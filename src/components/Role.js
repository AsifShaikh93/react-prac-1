import { useState } from "react";

function Role({ onRoleSelect, setInterviewStarted }) {
    const [role, setRole] = useState("");

    const gotRole = (e) => {
        e.preventDefault();
        if (!role.trim()) return alert("Please enter a role");
        setInterviewStarted(true);
        onRoleSelect(role);
    };

    return (
        <div>
            <form onSubmit={gotRole}>
                <h2>Enter your role</h2>
                <input 
                    type="text" 
                    placeholder="e.g. Java Developer" 
                    value={role}
                    onChange={(e) => setRole(e.target.value)} 
                />
                <button type="submit">Start Interview</button>
            </form>
        </div>
    );
}

export default Role;