import React from "react";
import { useNavigate, Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { buttonStyle } from '../constants/styles';
import logo from '../logo.svg';
import '../css/Loader.css';

const ShowScore = () => {
    const navigate = useNavigate();
    const { record, updateRecord } = useAppContext();
    if (!record.path) return <Navigate to="/" replace />;

    const redirectToNextPage = () => {
        updateRecord((r) => ({ demoStartedAt: r.demoStartedAt || new Date().toISOString() }), 'demo-start');
        navigate('/demo');
    };

    return (
        <div className="App">
            <header className="App-header">
                <img src={logo} className="App-logo" alt="logo" />
                <div className="congratulations-container">
                    <h3 style={{margin: "0px", marginBottom: "4px"}}>Congratulations, you can continue to the application.</h3>
                    Click continue to access the demo account.
                </div>
                <button onClick={() => redirectToNextPage()} style={{ ...buttonStyle, marginTop: "12px" }}>Continue</button>
            </header>
        </div>
    )
}

export default ShowScore;
