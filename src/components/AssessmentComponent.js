import React, { useState } from "react";
import { useNavigate } from 'react-router-dom';
import { borderStyles, buttonStyle } from '../constants/styles';
import { useAppContext } from '../context/AppContext';
import { nextQuestion, assess } from '../ml/assessment';
import { featureNames } from '../ml/survey330';

// The ID3 tree asks one question at a time. Each answer decides which question comes next.
const AssessmentComponent = () => {
    const navigate = useNavigate();
    const { updateRecord } = useAppContext();
    const [given, setGiven] = useState([]); // [[feature, 'Yes' | 'No'], ...]
    const [choice, setChoice] = useState(null);
    const question = nextQuestion(Object.fromEntries(given));

    const next = () => {
        const all = [...given, [question.key, choice]];
        const answers = Object.fromEntries(all);
        setChoice(null);
        if (nextQuestion(answers)) return setGiven(all);
        const result = assess(answers);
        updateRecord({ answers, order: all.map(([f]) => f), path: result.path, result }, 'assessment', { path: result.path });
        navigate('/assessment-result');
    };
    const back = () => { setChoice(given[given.length - 1][1]); setGiven(given.slice(0, -1)); };

    return (
        <div style={{ padding: "20px", alignSelf: "center", width: "min(640px, 90vw)", boxSizing: "border-box" }}>
            <h1 style={{ textAlign: "center", ...borderStyles, borderTop: "12px solid green" }}>User knowledge assessment</h1>
            <div style={borderStyles}>
                <p style={{ marginTop: 0, color: "#c8ccd4" }}>Question {given.length + 1} of {featureNames.length}</p>
                <h2 id="question" style={{ marginTop: 0 }}>{question.text}</h2>
                <div role="radiogroup" aria-labelledby="question" style={{ display: "flex", flexDirection: "column", rowGap: "12px", fontSize: "larger" }}>
                    {["Yes", "No"].map((value) => (
                        <label key={value}>
                            <input type="radio" name={question.key} checked={choice === value} onChange={() => setChoice(value)} style={{ marginRight: "8px" }} />
                            {value}
                        </label>
                    ))}
                </div>
            </div>
            <div style={{ display: "flex", columnGap: "12px", marginTop: "12px" }}>
                <button disabled={!choice} onClick={next} style={{ ...buttonStyle, background: choice ? 'green' : 'grey' }}>Next</button>
                {given.length > 0 && <button onClick={back} style={{ ...buttonStyle, background: "transparent", border: "1px solid lightgrey", lineHeight: "34px" }}>Back</button>}
            </div>
        </div>
    );
};

export default AssessmentComponent;
