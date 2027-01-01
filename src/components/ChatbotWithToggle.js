import React, { useState } from "react";
import { useLocation } from 'react-router-dom';
import Chatbot from "react-chatbot-kit";
import "react-chatbot-kit/build/main.css";
import "../css/StudyGuide.css";

import { useAppContext } from '../context/AppContext';
import config from '../chatbot/config';
import ActionProvider, { context } from "../chatbot/ActionProvider";
import MessageParser from "../chatbot/MessageParser";

// Study Guide appears after the ID3 assessment, so it cannot influence the answers.
const PAGES = ['/assessment-result', '/video-tutorial', '/score', '/demo', '/user-experience-survey', '/homepage'];

const ChatbotWithToggle = () => {
    const [isOpen, setIsOpen] = useState(false);
    const { pathname } = useLocation();
    const { record, updateRecord } = useAppContext();

    // Only the topic is saved, never the text the user typed.
    context.current = {
        record, page: pathname,
        log: (entry) => updateRecord((r) => ({ chat: [...r.chat, { time: new Date().toISOString(), page: pathname, ...entry }] }), 'chat', { intent: entry.intent })
    };

    if (!record.path || !PAGES.includes(pathname)) return null;
    return (
        <>
            <div className="guide-window" hidden={!isOpen} role="region" aria-label="Study Guide chatbot">
                <Chatbot config={config} actionProvider={ActionProvider} messageParser={MessageParser} placeholderText="Type your question" />
            </div>
            <button className="guide-toggle" onClick={() => setIsOpen(!isOpen)} aria-expanded={isOpen}>{isOpen ? 'Close guide' : '💬 Study Guide'}</button>
        </>
    );
};

export default ChatbotWithToggle;
