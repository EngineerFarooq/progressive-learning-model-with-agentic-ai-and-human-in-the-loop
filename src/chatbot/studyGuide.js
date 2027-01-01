// Study Guide: understands a question (classifier) and builds the answer from the intent, the ID3 path and the current page.
import { intents } from './knowledge';
import { train } from './classifier';
import { demoSteps, lessons, requiredLessons } from '../study/lessons';

const classify = train(intents);
export const THRESHOLD = 0.3;

// A recovery phrase (12 or more plain short words) or a private key must never be typed into a chat.
export const looksSecret = (text) => /\b(0x)?[0-9a-f]{64}\b/i.test(text) || /^\s*([a-z]{3,8}[\s,]+){11,23}[a-z]{3,8}\s*$/.test(text);

export const nextStep = (record, page) => {
    if (page === '/assessment-result') return record.path === 'direct' ? 'Click Continue to go to the demo account.' : 'Click “Start lessons”.';
    if (page === '/video-tutorial') {
        const open = requiredLessons(record).find((l) => !record.lessons[l.id]?.done);
        return open ? `Read the lesson “${open.title}” and answer its question.` : 'You can continue to the demo account with the green button.';
    }
    if (page === '/score') return 'Click Continue to open the demo account.';
    if (page === '/demo') {
        const step = demoSteps.find((s) => !record.demo[s.id]);
        return step ? `Next: ${step.text.toLowerCase()}. Ask the Study Agent, or do it yourself: ${step.how}` : 'You have finished all demo steps. Click “Continue to App”.';
    }
    if (page === '/user-experience-survey') return 'Open the survey link, fill it in, then tell the researcher.';
    return 'Use the menu at the top, or ask me about wallets, courses or transactions.';
};

export const understand = (text) => {
    const ranked = classify(text);
    return ranked[0].score >= THRESHOLD ? ranked[0] : { id: 'unknown', score: ranked[0].score };
};

export const reply = (text, { record, page }) => {
    if (looksSecret(text)) return { intent: 'secret', text: 'This looks like a recovery phrase or private key. Never share it with anyone, including me. I did not save it.' };
    const { id, score } = understand(text);
    if (id === 'unknown') return { intent: id, score, text: 'I am not sure I understood. Try other words, or choose a question:', options: true };
    if (id === 'next') return { intent: id, score, text: nextStep(record, page) };
    const t = intents.find((x) => x.id === id);
    return { intent: id, score, text: record.path === 'tutorial' && t.more ? `${t.answer} ${t.more}` : t.answer, link: t.link, options: id === 'greeting' };
};

// Questions offered as buttons, chosen for the page and the topics the user does not know yet.
const ask = { knowledge: 'What is a dApp?', wallet: 'What is a wallet?', navigation: 'What do the menu buttons do?', transaction: 'What is a gas fee?' };
export const suggestions = (record, page) => page === '/demo'
    ? ['What should I do next?', 'How do I register my wallet?', 'How do I buy a course?', 'What can the agent do?']
    : ['What should I do next?', ...lessons.filter((l) => record.answers[l.id] === 'No').map((l) => ask[l.id]), 'Is this real money?'].slice(0, 4);
