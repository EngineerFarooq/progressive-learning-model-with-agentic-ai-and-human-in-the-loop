import React, { useState } from "react";
import { buttonStyle, inputStyles } from '../constants/styles';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { blank, validId } from '../study/record';

const LandingComponent = () => {
    const navigate = useNavigate();
    const { record, updateRecord } = useAppContext();
    const [id, setId] = useState('');
    const [error, setError] = useState(false);
    const unfinished = !!record.path && !record.saved;

    const start = (e) => {
        e.preventDefault();
        const participantId = id.trim().toUpperCase();
        if (!validId(participantId)) return setError(true);
        updateRecord({ ...blank(), participantId, startedAt: new Date().toISOString() }, 'start');
        navigate('/initial-survey');
    };

    return (
        <form onSubmit={start} className="loader-container" style={{ flexDirection: "column", padding: "16px", textAlign: "center" }}>
            <h1 style={{ margin: "0px" }}>Lets begin!</h1>
            <p>A few short questions will find the best starting point for you.</p>
            <label>Participant ID
                <input value={id} onChange={(e) => { setId(e.target.value); setError(false); }} placeholder="C001" autoComplete="off" style={{ ...inputStyles, padding: "6px", width: "90px", minWidth: "0" }} />
            </label>
            {error && <p role="alert" style={{ color: "#ffb4a8" }}>Enter the ID given by the researcher, for example C001.</p>}
            <button type="submit" style={{ ...buttonStyle, marginTop: "16px" }}>Start</button>
            {unfinished && <p>A record for {record.participantId} is not saved yet. <a href="#/user-experience-survey" style={{ color: "#61dafb" }}>Open it</a> before starting a new one.</p>}
        </form>
    );
};

export default LandingComponent;
