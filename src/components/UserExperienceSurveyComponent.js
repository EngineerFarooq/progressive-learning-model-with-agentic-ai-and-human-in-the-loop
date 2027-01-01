import React, { useState } from "react";
import { useNavigate, Navigate } from 'react-router-dom';
import { buttonStyle } from '../constants/styles';
import { surveyUrl } from '../constants/constants';
import { useAppContext } from '../context/AppContext';
import { clear, toRow, toCSV, download } from '../study/record';
import logo from '../logo.svg';
import '../css/Loader.css';

const plain = { ...buttonStyle, background: "transparent", border: "1px solid lightgrey", lineHeight: "34px" };

const UserExperienceSurveyComponent = () => {
    const navigate = useNavigate();
    const { record, updateRecord } = useAppContext();
    const [showNext, setShowNext] = useState(false);
    if (!record.participantId) return <Navigate to="/" replace />;

    const saveRecord = () => {
        const final = { ...record, finishedAt: record.finishedAt || new Date().toISOString(), saved: true };
        updateRecord({ finishedAt: final.finishedAt, saved: true });
        download(`studychain_${record.participantId}.csv`, `\ufeff${toCSV(toRow(final))}`, 'text/csv');
        setTimeout(() => download(`studychain_${record.participantId}.json`, JSON.stringify(final, null, 2), 'application/json'), 400);
    };
    // A full reload also resets the demo account.
    const startNext = () => { clear(); window.location.hash = '#/'; window.location.reload(); };

    return (
        <div className="App">
            <header className="App-header" style={{ padding: "16px", boxSizing: "border-box" }}>
                <img src={logo} className="App-logo" alt="" />
                <div className="congratulations-container" style={{ height: "auto" }}>
                    You can continue to the application after filling the experience survey. <br />
                    <a onClick={() => setShowNext(true)} style={{ color: '#00247a', cursor: "pointer" }} rel="noreferrer" target="_blank" href={surveyUrl}> Kindly fill this survey before moving forward. </a>
                </div>
                {showNext && <button onClick={() => navigate('/application')} style={{ ...buttonStyle, marginTop: "12px" }}>Continue</button>}
                <div style={{ marginTop: "28px", fontSize: "16px" }}>
                    <p>For the researcher: participant {record.participantId}{record.saved ? ' (saved)' : ''}</p>
                    {process.env.REACT_APP_PREVIEW && <p>Preview only: files cannot be downloaded here. Use the installed version for the study.</p>}
                    <div style={{ display: "flex", justifyContent: "center", columnGap: "12px" }}>
                        <button onClick={saveRecord} style={plain}>Save study record</button>
                        <button onClick={startNext} disabled={!record.saved} style={{ ...plain, opacity: record.saved ? 1 : 0.5 }}>Start next participant</button>
                    </div>
                </div>
            </header>
        </div>
    );
};

export default UserExperienceSurveyComponent;
