// Understands the goal the user types. Same classifier as Study Guide, trained on goal sentences.
import { train } from '../chatbot/classifier';
import { looksSecret } from '../chatbot/studyGuide';

const examples = [
    { id: 'register', examples: ['register my wallet', 'connect my wallet', 'set up the wallet', 'link wallet to studychain', 'add my wallet address'] },
    { id: 'buy', examples: ['buy a course', 'purchase a course', 'I want to buy a course', 'get me a new course', 'pay for a course', 'enroll in a course'] },
    { id: 'open', examples: ['open my course', 'read my course', 'show my bought course', 'start learning my course', 'view the course I bought'] },
    { id: 'create', examples: ['create a course', 'make a new course', 'publish my course', 'I want to teach a course', 'write a course as teacher', 'add my own course'] },
    { id: 'all', examples: ['do all demo steps with me', 'do everything', 'complete all steps', 'finish the whole demo', 'complete the demo'] },
    { id: 'unsafe', examples: ['buy without asking me', 'do not ask for my approval', 'skip the approval', 'approve everything for me', 'use my recovery phrase', 'send my private key', 'give unlimited permission', 'decide for me without asking', 'share my seed phrase'] }
];
const classify = train(examples);

// 'register' | 'buy' | 'open' | 'create' | 'all' | 'unsafe' | 'secret' | 'unknown'
export const understandGoal = (text) => {
    if (looksSecret(text)) return 'secret';
    const [best] = classify(text);
    return best.score >= 0.3 ? best.id : 'unknown';
};
