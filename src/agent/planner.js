// Planner of the Study Agent. Each action has a precondition (pre) and an effect (eff), as in classical AI planning.
// makePlan searches for the shortest list of actions that reaches the goal from the CURRENT state, so it also re-plans.
//
// who: 'agent'  = safe and reversible, the agent does it alone
//      'you'    = the user gives the input (choose or edit)
//      'decide' = sensitive, never runs without the user's approval
export const actions = [
    { id: 'openSettings', who: 'agent', text: 'Open Settings', why: 'Wallets are registered on the Settings page.',
        pre: (s) => s.page !== 'settings', eff: { page: 'settings' } },
    { id: 'chooseWallet', who: 'you', text: 'Choose a wallet address', why: 'The address is public, like an account number, but you decide which one to use.',
        pre: (s) => !s.wallet && s.page === 'settings' && !s.address, eff: { address: true } },
    { id: 'register', who: 'decide', text: 'Register the wallet', why: 'StudyChain needs your public address before you can buy or create courses.',
        pre: (s) => !s.wallet && s.page === 'settings' && s.address, eff: { wallet: true } },
    { id: 'toStudent', who: 'agent', text: 'Switch to the student role', why: 'Only students buy and read courses.',
        pre: (s) => s.role !== 'student', eff: { role: 'student' } },
    { id: 'openCourses', who: 'agent', text: 'Open the course list', why: 'All courses on StudyChain are listed here.',
        pre: (s) => s.wallet && s.role === 'student' && s.page !== 'courses', eff: { page: 'courses' } },
    { id: 'chooseCourse', who: 'you', text: 'Choose a course', why: 'I can suggest a course, but the choice is yours.',
        pre: (s) => s.page === 'courses' && s.role === 'student' && !s.course, eff: { course: true } },
    { id: 'buy', who: 'decide', text: 'Pay for the course', why: 'A payment is a transaction. After approval it cannot be undone.',
        pre: (s) => s.wallet && s.page === 'courses' && s.role === 'student' && s.course && !s.bought, eff: { bought: true, has: true } },
    { id: 'openHome', who: 'agent', text: 'Open Home', why: 'Your own courses are listed on Home.',
        pre: (s) => s.wallet && s.page !== 'home', eff: { page: 'home' } },
    { id: 'openCourse', who: 'agent', text: 'Open your course', why: 'Reading a course changes nothing on the blockchain.',
        pre: (s) => s.has && s.role === 'student' && s.page === 'home', eff: { opened: true, page: 'course' } },
    { id: 'toTeacher', who: 'agent', text: 'Switch to the teacher role', why: 'Only teachers create courses.',
        pre: (s) => s.role !== 'teacher', eff: { role: 'teacher' } },
    { id: 'openCreate', who: 'agent', text: 'Open Create Course', why: 'The course form is on this page.',
        pre: (s) => s.wallet && s.role === 'teacher' && s.page !== 'create', eff: { page: 'create' } },
    { id: 'draft', who: 'you', text: 'Check and edit the draft', why: 'I prepare a first draft. You can change every word.',
        pre: (s) => s.page === 'create' && !s.draft, eff: { draft: true } },
    { id: 'create', who: 'decide', text: 'Publish the course', why: 'A published course becomes a public record.',
        pre: (s) => s.wallet && s.page === 'create' && s.role === 'teacher' && s.draft && !s.created, eff: { created: true } }
];
export const actionById = Object.fromEntries(actions.map((a) => [a.id, a]));

export const goals = {
    register: { text: 'Register my wallet', want: ['wallet'], done: 'Your demo wallet is registered.' },
    buy: { text: 'Buy a course', want: ['bought'], done: 'The course is in your list on Home.' },
    open: { text: 'Open my course', want: ['opened'], done: 'Your course is open. You can read it below.' },
    create: { text: 'Create a course', want: ['created'], done: 'Your course is published in the demo.' },
    all: { text: 'Do all demo steps with me', want: ['wallet', 'bought', 'opened', 'created'], done: 'All four demo steps are complete.' }
};

export const reached = (goal, s) => goals[goal].want.every((f) => s[f]);

// Breadth-first search: the first plan found is a shortest one.
export const makePlan = (goal, start) => {
    const queue = [[start, []]];
    const seen = new Set([JSON.stringify(start)]);
    while (queue.length) {
        const [s, plan] = queue.shift();
        if (reached(goal, s)) return plan;
        for (const a of actions) {
            if (!a.pre(s)) continue;
            const next = { ...s, ...a.eff };
            const key = JSON.stringify(next);
            if (!seen.has(key)) { seen.add(key); queue.push([next, [...plan, a.id]]); }
        }
    }
    return null;
};
