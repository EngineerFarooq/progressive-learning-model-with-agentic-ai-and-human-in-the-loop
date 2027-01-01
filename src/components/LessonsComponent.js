import React, { useState } from "react";
import { useNavigate, Navigate } from 'react-router-dom';
import ReactPlayer from 'react-player';
import { useAppContext } from "../context/AppContext";
import { borderStyles, buttonStyle } from '../constants/styles';
import { lessons, requiredLessons } from '../study/lessons';

// Progressive Learning Model: a required lesson opens after the one before it is completed.
const LessonsComponent = () => {
    const navigate = useNavigate();
    const { record, updateRecord } = useAppContext();
    const required = record.path ? requiredLessons(record) : [];
    const firstOpen = required.find((l) => !record.lessons[l.id]?.done);
    const [open, setOpen] = useState(firstOpen?.id || null);
    const [message, setMessage] = useState(null);
    if (!record.path) return <Navigate to="/" replace />;

    const show = (id) => { setOpen(open === id ? null : id); setMessage(null); };
    const answer = (lesson, i) => {
        const right = i === lesson.correct;
        updateRecord((r) => {
            const old = r.lessons[lesson.id] || { errors: 0 };
            return { lessons: { ...r.lessons, [lesson.id]: right ? { ...old, done: true } : { ...old, errors: old.errors + 1 } } };
        }, right ? 'lesson-done' : 'lesson-error', { lesson: lesson.id });
        setMessage({ right, text: right ? 'Correct! Well done.' : `Not quite. ${lesson.hint}` });
    };
    const next = (lesson) => { const n = required[required.indexOf(lesson) + 1]; setMessage(null); setOpen(n ? n.id : null); };

    const card = (lesson, i, isRequired) => {
        const done = record.lessons[lesson.id]?.done;
        const locked = isRequired && !done && lesson !== firstOpen;
        const isOpen = open === lesson.id && !locked;
        return (
            <div key={lesson.id} style={{ ...borderStyles, marginBottom: "12px", opacity: locked ? 0.6 : 1 }}>
                <button onClick={() => show(lesson.id)} disabled={locked} aria-expanded={isOpen}
                    style={{ all: "unset", boxSizing: "border-box", width: "100%", cursor: locked ? "default" : "pointer", display: "flex", justifyContent: "space-between", columnGap: "12px", fontSize: "20px", fontWeight: 600 }} className="lesson-head">
                    <span>{isRequired ? `${i + 1}. ` : ''}{lesson.title}</span>
                    <span style={{ fontSize: "16px", fontWeight: 400, color: done ? "#7ddc82" : "#c8ccd4" }}>{done ? 'Done ✓' : locked ? 'Locked' : isRequired ? 'Open' : 'Optional'}</span>
                </button>
                {isOpen && <div style={{ lineHeight: 1.5 }}>
                    {lesson.text.map((t) => <p key={t}>{t}</p>)}
                    {lesson.video && <ReactPlayer url={lesson.video} controls={true} width="100%" height="auto" />}
                    {lesson.image && <img src={lesson.image} alt={lesson.alt} style={{ maxWidth: "100%", borderRadius: "8px" }} />}
                    {done && !message ? null : <>
                        <h3>{lesson.question}</h3>
                        <div style={{ display: "flex", flexDirection: "column", rowGap: "8px", alignItems: "flex-start" }}>
                            {lesson.options.map((o, k) => <button key={o} disabled={done} onClick={() => answer(lesson, k)}
                                style={{ ...buttonStyle, height: "auto", minHeight: "36px", textAlign: "left", background: done && k === lesson.correct ? "green" : "#376B7E" }}>{o}</button>)}
                        </div>
                    </>}
                    {message && <p role="status" style={{ color: message.right ? "#7ddc82" : "#ffcf7a" }}>{message.text}</p>}
                    {done && message && isRequired && lesson !== required[required.length - 1] && <button onClick={() => next(lesson)} style={buttonStyle}>Next lesson</button>}
                </div>}
            </div>
        );
    };

    const optional = lessons.filter((l) => !required.includes(l));
    return (
        <div style={{ padding: "20px", width: "min(760px, 92vw)", boxSizing: "border-box", alignSelf: "center" }}>
            <h1 style={{ textAlign: "center", ...borderStyles, borderTop: "12px solid green" }}>{required.length ? 'Your lessons' : 'Lessons'}</h1>
            {required.map((l, i) => card(l, i, true))}
            {optional.length > 0 && <>
                {required.length > 0 && <h2>More lessons, if you want them</h2>}
                {optional.map((l, i) => card(l, i, false))}
            </>}
            {firstOpen
                ? <p>Answer the question in each lesson to open the next one.</p>
                : <button onClick={() => navigate('/score')} style={buttonStyle}>Continue to the demo account</button>}
        </div>
    );
};

export default LessonsComponent;
