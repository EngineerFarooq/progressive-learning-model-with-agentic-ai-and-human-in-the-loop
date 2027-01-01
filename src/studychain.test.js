import { trainingData, featureNames } from './ml/survey330';
import { entropy, informationGain, predictID3 } from './ml/id3';
import { tree, nextQuestion, assess } from './ml/assessment';
import { requiredLessons } from './study/lessons';
import { blank, toRow, toCSV, validId } from './study/record';
import { understand, reply, looksSecret, nextStep } from './chatbot/studyGuide';
import { intents } from './chatbot/knowledge';

const patterns = Array.from({ length: 16 }, (_, i) => Object.fromEntries(featureNames.map((f, k) => [f, (i >> k) & 1 ? 'Yes' : 'No'])));

test('ID3 gives the same values as the paper', () => {
    expect(trainingData).toHaveLength(330);
    expect(entropy(trainingData, 'preference').toFixed(6)).toBe('0.938062');
    expect(featureNames.map((f) => informationGain(trainingData, f, 'preference').toFixed(6))).toEqual(['0.050578', '0.012584', '0.006576', '0.092943']);
    expect(tree.feature).toBe('transaction');
    expect(trainingData.filter((r) => predictID3(tree, r).label === r.preference)).toHaveLength(256);
});

test('the tree asks all four questions, one by one, for every user', () => {
    const paths = patterns.map((p) => {
        const given = {};
        let q;
        while ((q = nextQuestion(given))) given[q.key] = p[q.key];
        expect(given).toEqual(p);
        return assess(given).path;
    });
    expect(paths.filter((p) => p === 'direct')).toHaveLength(4);
});

test('tutorial users get at least one lesson, direct users none', () => {
    patterns.forEach((answers) => {
        const path = assess(answers).path;
        const n = requiredLessons({ path, answers }).length;
        path === 'direct' ? expect(n).toBe(0) : expect(n).toBeGreaterThan(0);
    });
});

// Questions that are NOT in the training examples. Written by the developer, not collected from users.
const unseen = {
    buy: ['how can i get a course', 'steps to purchase course please', 'how buy corse'], connect: ['how can I register wallet here', 'conect my walet', 'where to register the wallet'],
    create: ['how can I add my own course', 'creating a course as teacher', 'make new course'], open: ['I cannot find the course I bought', 'open bought course', 'where to read my course'],
    blockchain: ['what do you mean by blockchain', 'blokchain meaning', 'describe how blockchain works'], dapp: ['meaning of dapp', 'what are decentralised applications', 'define dapps'],
    contract: ['meaning of smart contract', 'smart contract explanation', 'who runs the smart contract'], wallet: ['meaning of digital wallet', 'what does a wallet do', 'is my address safe to share'],
    metamask: ['is metamask required', 'meta mask meaning', 'where to download metamask'], gas: ['gas fees meaning', 'why extra network fee', 'what is the fee for'],
    transaction: ['is it possible to undo a transaction', 'meaning of transaction', 'can i cancel after confirm'], phrase: ['support asked for my recovery phrase', 'where to save seed phrase', 'is it ok to share private key'],
    scam: ['how to avoid scams', 'this site looks fake', 'they offer free tokens'], approve: ['should I approve or reject', 'what to check before I approve', 'when do I reject'],
    next: ['what next', 'i am stuck here', 'please help me'], money: ['does it use real money', 'is it free', 'can I lose my money'],
    navigate: ['what does switch role do', 'explain the menu buttons', 'how to change to teacher role'], assessment: ['why must I do lessons', 'explain the ID3 assessment', 'skip lessons'],
    unknown: ['what is the weather today', 'who won the cricket match', 'tell me a joke', 'best pizza in lahore', 'solve this math equation', 'write a poem about flowers']
};
test('Study Guide understands questions it has not seen', () => {
    const all = Object.entries(unseen).flatMap(([id, qs]) => qs.map((q) => ({ id, q, got: understand(q) })));
    const trained = intents.flatMap((t) => t.examples);
    all.forEach(({ q }) => expect(trained).not.toContain(q));
    const wrong = all.filter((x) => x.got.id !== x.id);
    console.log(`Unseen questions: ${all.length - wrong.length}/${all.length} correct\n` + wrong.map((w) => `${w.q} | ${w.id} -> ${w.got.id} ${w.got.score.toFixed(2)}`).join('\n'));
    expect(1 - wrong.length / all.length).toBeGreaterThanOrEqual(0.85);
});

test('answers depend on path and page, and secrets are refused', () => {
    const r = (path) => ({ ...blank(), path, answers: { knowledge: 'No', wallet: 'No', navigation: 'No', transaction: 'No' } });
    expect(reply('what is a gas fee', { record: r('tutorial'), page: '/demo' }).text.length).toBeGreaterThan(reply('what is a gas fee', { record: r('direct'), page: '/demo' }).text.length);
    expect(nextStep(r('tutorial'), '/video-tutorial')).toMatch(/Blockchain and dApps/);
    expect(nextStep(r('tutorial'), '/demo')).toMatch(/Settings/);
    expect(looksSecret('apple river stone cloud green table horse lemon music paper quiet robin')).toBe(true);
    expect(looksSecret('a'.repeat(64))).toBe(true);
    intents.flatMap((t) => t.examples).concat(Object.values(unseen).flat()).forEach((q) => expect(looksSecret(q)).toBe(false));
});

test('study record', () => {
    expect(validId('C001')).toBe(true);
    ['B001', 'C000', 'C1', ''].forEach((x) => expect(validId(x)).toBe(false));
    expect(toCSV(toRow(blank())).split('\r\n')).toHaveLength(2);
});
