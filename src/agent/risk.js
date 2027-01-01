// Risk assessment before every sensitive action. The rules are fixed, so each level can be explained to the user.
import { looksSecret } from '../chatbot/studyGuide';

export const START_BALANCE = 10; // demo ETH
export const GAS_FEE = 0.01;     // demo ETH
export const HIGH_SHARE = 0.3;   // a payment above 30% of the balance is high risk

const eth = (n) => `${Number(n.toFixed(2))} ETH`;

// Returns { level: 'medium' | 'high', reasons, details, blocked }
export const assessRisk = (action, input, balance) => {
    if (action === 'register') return {
        level: 'medium',
        details: [['Wallet address', input.address]],
        reasons: ['It connects your public address to your StudyChain account.', 'It does not ask for your recovery phrase and cannot move your funds.']
    };
    if (action === 'buy') {
        const { title, auther, amount } = input.course;
        const total = amount + GAS_FEE;
        const share = amount / balance;
        const reasons = ['A payment cannot be undone.'];
        if (share > HIGH_SHARE) reasons.push(`The price is ${Math.round(share * 100)}% of your balance.`);
        return {
            level: share > HIGH_SHARE ? 'high' : 'medium', reasons,
            details: [['Course', title], ['Paid to', auther], ['Price', eth(amount)], ['Gas fee', eth(GAS_FEE)], ['Total', eth(total)], ['Balance after', total > balance ? 'Not enough' : eth(balance - total)]],
            blocked: total > balance ? 'You do not have enough demo ETH for this course.' : null
        };
    }
    const secret = Object.values(input.draft).some((v) => looksSecret(String(v)));
    return {
        level: secret ? 'high' : 'medium',
        details: [['Title', input.draft.title], ['Price', eth(Number(input.draft.cost))]],
        reasons: ['Everyone will be able to see this course.', 'A record on the blockchain is hard to remove.'],
        blocked: secret ? 'The text looks like it contains a recovery phrase or private key. Reject and remove it.' : null
    };
};
