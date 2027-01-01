// One lesson for each of the four topics that ID3 asks about. Order = progressive learning order.
const pub = process.env.PUBLIC_URL;

export const lessons = [
    {
        id: 'knowledge', title: 'Blockchain and dApps',
        text: ['A blockchain is a shared record kept by many computers. A decentralized application (dApp) uses this record, so no single company controls it.',
            'StudyChain is a dApp: courses are bought and recorded through a smart contract, a program that runs on the blockchain.'],
        video: `${pub}/blockchain-tutorial.mp4`,
        question: 'Where does a dApp keep its important records?',
        options: ['On a blockchain shared by many computers', 'Only on one company’s computer', 'In your email'], correct: 0,
        hint: 'Think about the word “decentralized”: no single owner keeps the record.'
    },
    {
        id: 'wallet', title: 'Digital wallet',
        text: ['A wallet such as MetaMask is your key to a dApp. Its public address can be shared, like an account number.',
            'Its recovery phrase must stay secret. StudyChain will never ask for it. The picture shows how to see which websites your wallet is connected to.'],
        image: `${pub}/MetaMask_find_connected_sites_extension.gif`, alt: 'MetaMask menu showing the connected websites',
        question: 'Which one is safe to share?',
        options: ['Recovery phrase', 'Public address', 'Private key'], correct: 1,
        hint: 'Anyone who has the recovery phrase or the private key controls the wallet.'
    },
    {
        id: 'navigation', title: 'Finding your way in StudyChain',
        text: ['The menu at the top has four parts. Settings: register your wallet. Buy Course: see and buy courses. Switch Role: change between student and teacher. Home: see your own courses.',
            'A virtual tour will show you these buttons when the demo account opens.'],
        question: 'Where do you register your wallet?',
        options: ['Buy Course', 'Switch Role', 'Settings'], correct: 2,
        hint: 'It is the part of the menu for your own account.'
    },
    {
        id: 'transaction', title: 'Buying with a transaction',
        text: ['When you buy a course, your wallet shows a request with the price, the gas fee and the total. Gas is the network fee.',
            'Check the details before you confirm. A confirmed transaction usually cannot be undone.'],
        video: `${pub}/buy-course.mp4`,
        question: 'What should you do before you confirm a transaction?',
        options: ['Confirm quickly', 'Check the price, fee and total', 'Send your recovery phrase'], correct: 1,
        hint: 'After you confirm, it usually cannot be undone.'
    }
];

// Steps of the demo account. Completed steps are saved in the study record.
export const demoSteps = [
    { id: 'register', text: 'Register the demo wallet', how: 'Click Settings, select a wallet and click “Register your wallet!”.' },
    { id: 'buy', text: 'Buy a course', how: 'Click Buy Course and press one of the green Buy buttons.' },
    { id: 'open', text: 'Open your course', how: 'Click Home and press Open Course.' },
    { id: 'create', text: 'Create a course as a teacher', how: 'Click Switch Role, then Create Course, fill in the form and submit it.' }
];

// Tutorial path: lessons for the topics answered "No" are required, the others are optional. Direct path: all are optional.
export const requiredLessons = (record) => record.path === 'tutorial' ? lessons.filter((l) => record.answers[l.id] === 'No') : [];
