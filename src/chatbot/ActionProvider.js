import { reply } from './studyGuide';

// Set by ChatbotWithToggle, so the guide always knows the current page and study record.
export const context = { current: null };

class ActionProvider {
    constructor(createChatBotMessage, setStateFunc, createClientMessage) {
        this.createChatBotMessage = createChatBotMessage;
        this.createClientMessage = createClientMessage;
        this.setState = setStateFunc;
    }

    add = (...messages) => this.setState((prev) => ({ ...prev, messages: [...prev.messages, ...messages] }));

    answer = (text, clicked) => {
        const r = reply(text, context.current);
        context.current.log({ intent: r.intent, clicked: !!clicked });
        const bot = this.createChatBotMessage(r.text, { widget: r.link ? 'link' : r.options ? 'options' : undefined, payload: r.link });
        clicked ? this.add(this.createClientMessage(text), bot) : this.add(bot);
    };
}

export default ActionProvider;
