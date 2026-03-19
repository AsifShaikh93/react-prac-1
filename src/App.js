import { useState } from 'react';
import './App.css';
import Role from './components/Role';
import Interview from './components/Interview';
import axios from 'axios';

function App() {
  const [ql, setQl] = useState(null);
  const [interviewStarted, setInterviewStarted] = useState(false);

  const handleRole = async (role) => {
    const BACKEND_URL = "https://test-backend.c-321a6c0.stage.kyma.ondemand.com";
    try {
      const response = await axios.post(`${BACKEND_URL}/generate-questions`, { role: role });
      if (response.data && response.data.questions) {
        setQl(response.data.questions);
      }
    } catch (err) {
      console.error("Error generating questions:", err);
    }
  }

  return (
    <div className="App">
      {!interviewStarted || !ql ? (
        <Role onRoleSelect={handleRole} setInterviewStarted={setInterviewStarted} />
      ) : (
        <Interview questions={ql} />
      )}
    </div>
  );
};

export default App;