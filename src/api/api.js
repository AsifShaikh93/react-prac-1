import axios from "axios"

export const transcribeChunk = async (blob) => {

    const form = new FormData()
    form.append("video", blob)

    const res = await axios.post("http://127.0.0.1:8000/transcribe-chunk", form)

    return res.data.text
}