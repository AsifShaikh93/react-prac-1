import { useEffect, useRef, useState } from "react";

function Recorder({ socket }) {
    const streamRef = useRef(null);
    const videoRef = useRef(null);
    const processorRef = useRef(null);
    const audioContextRef = useRef(null);
    const [recording, setRecording] = useState(false);

    useEffect(() => {
        const initCamera = async () => {
            try {
                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true
                });
                streamRef.current = stream;
                if (videoRef.current) videoRef.current.srcObject = stream;
            } catch (err) {
                console.error("Camera error:", err);
            }
        };
        initCamera();

        return () => {
            streamRef.current?.getTracks().forEach(track => track.stop());
        };
    }, []);

    const startRecording = async () => {
        const stream = streamRef.current;
        if (!stream) return;

        const audioContext = new AudioContext({ sampleRate: 16000 });
        audioContextRef.current = audioContext;

        const source = audioContext.createMediaStreamSource(stream);
        const processor = audioContext.createScriptProcessor(4096, 1, 1);
        processorRef.current = processor;

        source.connect(processor);
        processor.connect(audioContext.destination);

        processor.onaudioprocess = (e) => {
            // Use the socket passed from Interview.jsx
            if (!socket || socket.readyState !== WebSocket.OPEN) return;

            const input = e.inputBuffer.getChannelData(0);
            const int16 = new Int16Array(input.length);
            for (let i = 0; i < input.length; i++) {
                int16[i] = input[i] * 32767;
            }
            socket.send(int16.buffer);
        };

        setRecording(true);
    };

    const stopRecording = () => {
        if (processorRef.current) {
            processorRef.current.onaudioprocess = null;
            processorRef.current.disconnect();
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
        }
        setRecording(false);
    };

    return (
        <div>
            <video width={400} muted ref={videoRef} autoPlay style={{ borderRadius: "8px" }} />
            <br />
            <button onClick={startRecording} disabled={recording}>Start Recording</button>
            <button onClick={stopRecording} disabled={!recording}>Stop Recording</button>
        </div>
    );
}

export default Recorder;