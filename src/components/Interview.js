import axios from "axios";
import Recorder from "./Recorder";
import { useState, useEffect, useRef } from "react";
import Result from "./Result";

function Interview({ questions }) {
    const [currentQ, setCurrentQ] = useState(0);
    const [qalist, setQalist] = useState([]);
    const [results, setResults] = useState(null);
    const socketRef = useRef(null);
    const currentQRef = useRef(0);

    useEffect(() => {
        currentQRef.current = currentQ;
    }, [currentQ]);

    // 1. Initialize qalist correctly once
    useEffect(() => {
        if (questions && questions.length > 0) {
            const initial = questions.map(q => ({ question: q, answer: "" }));
            setQalist(initial);
        }
    }, [questions]);

    // 2. Manage WebSocket lifecycle
    useEffect(() => {
        const socket = new WebSocket("wss://test-backend.c-321a6c0.stage.kyma.ondemand.com/ws");
        socketRef.current = socket;

        socket.onopen = () => console.log("WebSocket Connected ✅");

        socket.onmessage = (event) => {
            if (event.data) {
                const text = event.data;
                setQalist(prev => {
                    const updated = [...prev];
                    const idx = currentQRef.current;
                    if (updated[idx]) {
                        updated[idx].answer = (updated[idx].answer + " " + text).trim();
                    }
                    return updated;
                });
            }
        };

        socket.onerror = (err) => console.error("WebSocket Error ❌", err);

        return () => {
            if (socketRef.current) {
                socketRef.current.close();
            }
        };
    }, []);

    const handleSubmit = async () => {
        const formData = new FormData();
        // Send as a plain string so the backend can json.loads() it
        formData.append("qalist", JSON.stringify(qalist));

        try {
            const response = await axios.post("https://test-backend.c-321a6c0.stage.kyma.ondemand.com/evaluate-interview", formData);
            setResults(response.data);
        } catch (error) {
            console.error("Submission failed", error);
        }
    };

    if (results) return <Result results={results} />;

    // Safety check for empty questions
    if (!questions || questions.length === 0) return <p>Loading questions...</p>;

    return (
        <div style={{ padding: "20px" }}>
            {/* Displaying the question specifically from the questions array */}
            <h3>Question {currentQ + 1}:</h3>
            <p style={{ fontSize: "1.2rem", fontWeight: "bold" }}>
                {questions[currentQ]}
            </p>

            <p><b>Live Answer:</b> {qalist[currentQ]?.answer || "Waiting for speech..."}</p>

            <Recorder socket={socketRef.current} />

            <div style={{ marginTop: "20px" }}>
                <button onClick={() => setCurrentQ(currentQ - 1)} disabled={currentQ === 0}>
                    Previous
                </button>
                <button onClick={() => setCurrentQ(currentQ + 1)} disabled={currentQ === questions.length - 1}>
                    Next
                </button>

                {currentQ === questions.length - 1 && (
                    <button onClick={handleSubmit} style={{ marginLeft: "10px", backgroundColor: "green", color: "white" }}>
                        Submit Interview
                    </button>
                )}
            </div>
        </div>
    );
}

export default Interview;