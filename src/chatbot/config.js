import { createChatBotMessage } from "react-chatbot-kit";
import { context } from './ActionProvider';
import { suggestions } from './studyGuide';

const Options = ({ actionProvider }) => {
    const { record, page } = context.current;
    return (
        <div className="guide-options">
            {suggestions(record, page).map((q) => <button key={q} type="button" onClick={() => actionProvider.answer(q, true)}>{q}</button>)}
        </div>
    );
};

const LinkComponent = ({ payload }) => payload
    ? <a className="guide-link" href={payload[0]} target="_blank" rel="noopener noreferrer">{payload[1]}</a>
    : null;

const config = {
    botName: "Study Guide",
    initialMessages: [
        createChatBotMessage("Hi, I am Study Guide, an automatic assistant. Ask me a question or choose one:", { widget: "options" }),
    ],
    customStyles: {
        botMessageBox: { backgroundColor: "#376B7E" },
        chatButton: { backgroundColor: "#376B7E" },
    },
    customComponents: {
        header: () => <div className="react-chatbot-kit-chat-header">Study Guide · AI chatbot</div>,
        botAvatar: () => <div className="guide-avatar" aria-hidden="true">SG</div>,
        userAvatar: () => <div className="guide-avatar user" aria-hidden="true">You</div>,
    },
    widgets: [
        { widgetName: "options", widgetFunc: (props) => <Options {...props} /> },
        { widgetName: "link", widgetFunc: (props) => <LinkComponent {...props} /> },
    ],
};

export default config;
