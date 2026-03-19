function Result({ results }) {
    return (
        <div style={{ textAlign: "left", padding: "20px" }}>
            <h1>Interview Results</h1>
            {results.map((result, index) => (
                <div key={index} style={{ borderBottom: "1px solid #ccc", marginBottom: "10px" }}>
                    <h3>Q: {result.question}</h3>
                    <p><strong>Score:</strong> {result.score}/10</p>
                    <p><strong>Feedback:</strong> {result.feedback}</p>
                </div>
            ))}
        </div>
    );
}

export default Result;