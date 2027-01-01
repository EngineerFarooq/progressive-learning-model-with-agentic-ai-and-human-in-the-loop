// User assessment with ID3. The tree is trained in the browser on the 330 survey records (names removed).
import { trainingData, featureNames, questions } from './survey330';
import { trainID3, predictID3 } from './id3';

export const tree = trainID3(trainingData, featureNames, 'preference');
const byKey = Object.fromEntries(questions.map((q) => [q.key, q]));

// The tree itself decides what to ask next: it starts at the root and follows the answers given so far.
export const nextQuestion = (answers) => {
    let node = tree;
    while (!node.leaf) {
        if (!(node.feature in answers)) return byKey[node.feature];
        node = node.branches[answers[node.feature]];
    }
    return null;
};

// 'dApp' -> straight to the demo account, 'Tutorial' -> lessons first
export const assess = (answers) => {
    const { label, path, counts } = predictID3(tree, answers);
    const total = Object.values(counts).reduce((a, b) => a + b, 0);
    return { path: label === 'dApp' ? 'direct' : 'tutorial', rule: path, agree: counts[label], total };
};
