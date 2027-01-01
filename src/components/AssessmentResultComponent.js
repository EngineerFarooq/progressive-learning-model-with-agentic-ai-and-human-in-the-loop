import React from "react";
import { useNavigate, Navigate } from 'react-router-dom';
import { buttonStyle } from '../constants/styles';
import { useAppContext } from '../context/AppContext';
import { requiredLessons } from '../study/lessons';
import logo from '../logo.svg';
import '../css/Loader.css';

const AssessmentResultComponent = () => {
    const navigate = useNavigate();
    const { record } = useAppContext();
    if (!record.path) return <Navigate to="/" replace />;
    const direct = record.path === 'direct';
    const count = requiredLessons(record).length;

    return (
        <div className="App">
            <header className="App-header" style={{ padding: "16px", boxSizing: "border-box" }}>
                <img src={logo} className="App-logo" alt="" />
                <div className="congratulations-container" style={{ height: "auto", maxWidth: "720px" }}>
                    <h3 style={{ margin: "0px", marginBottom: "4px" }}>{direct ? "You can go straight to the demo account." : `Start with ${count} short ${count === 1 ? 'lesson' : 'lessons'}.`}</h3>
                    {direct ? "You can still open the lessons if you want them." : "They cover the topics that are new to you. The demo account opens after them."}
                </div>
                <p style={{ fontSize: "16px", maxWidth: "640px" }}>
                    Why? In our earlier survey, {record.result.agree} of the {record.result.total} people with the same answers preferred {direct ? 'to start directly' : 'a tutorial first'}.
                </p>
                <div style={{ display: "flex", columnGap: "12px" }}>
                    <button onClick={() => navigate(direct ? '/score' : '/video-tutorial')} style={buttonStyle}>{direct ? 'Continue' : 'Start lessons'}</button>
                    {direct && <button onClick={() => navigate('/video-tutorial')} style={{ ...buttonStyle, background: "transparent", border: "1px solid lightgrey", lineHeight: "34px" }}>See the lessons</button>}
                </div>
            </header>
        </div>
    );
};

export default AssessmentResultComponent;
