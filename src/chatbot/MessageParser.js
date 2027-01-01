class MessageParser {
    constructor(actionProvider) {
        this.actionProvider = actionProvider;
    }

    parse(message) {
        message.trim() && this.actionProvider.answer(message);
    }
}

export default MessageParser;
