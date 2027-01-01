import { makePlan, goals, actionById, reached } from './agent/planner';
import { StudyAgent } from './agent/agent';
import { assessRisk } from './agent/risk';
import { understandGoal } from './agent/goals';

// A small copy of the demo account
const makeWorld = (start = {}) => {
    const w = { wallet: false, role: 'student', page: 'home', bought: 0, opened: 0, created: 0, balance: 10, acts: [], broken: false, ...start };
    const change = { openSettings: { page: 'settings' }, openCourses: { page: 'courses' }, openHome: { page: 'home' }, openCreate: { page: 'create' }, toStudent: { role: 'student' }, toTeacher: { role: 'teacher' }, register: { wallet: true } };
    return {
        w, sense: () => ({ ...w }),
        act: (id) => {
            w.acts.push(id);
            if (w.broken) return;
            if (change[id]) Object.assign(w, change[id]);
            if (id === 'buy') w.bought += 1;
            if (id === 'openCourse') { w.opened += 1; w.page = 'course'; }
            if (id === 'create') w.created += 1;
        }
    };
};
const course = { title: 'Smart Contracts', auther: 'X', amount: 3 };
const draft = { title: 'T', summary: 'S', content: 'C', cost: 2 };
const inputs = { chooseWallet: '0xDemo', chooseCourse: course, draft };
const run = (agent, answer = () => true) => {
    for (let i = 0; i < 200; i += 1) {
        if (agent.status === 'running') agent.tick();
        else if (agent.status === 'input') agent.give(inputs[agent.plan[0]]);
        else if (agent.status === 'decide') agent.decide(answer(agent.plan[0]));
        else if (agent.status === 'rejected') agent.tryAgain();
        else return agent.status;
    }
    return 'endless';
};

test('the planner finds a valid plan for every goal from every reachable start', () => {
    let n = 0;
    Object.keys(goals).forEach((goal) => ['student', 'teacher'].forEach((role) => ['home', 'settings', 'courses', 'create', 'course'].forEach((page) => [[false, false], [true, false], [true, true]].forEach(([wallet, has]) => {
        let s = { wallet, role, page, has, bought: false, opened: false, created: false, address: false, course: false, draft: false };
        const plan = makePlan(goal, s);
        plan.forEach((id) => { expect(actionById[id].pre(s)).toBe(true); s = { ...s, ...actionById[id].eff }; });
        expect(reached(goal, s)).toBe(true);
        n += 1;
    }))));
    expect(n).toBe(150);
});

test('a goal includes the steps it depends on', () => {
    const agent = new StudyAgent(makeWorld());
    agent.start('open');
    expect(agent.plan).toEqual(['openSettings', 'chooseWallet', 'register', 'openCourses', 'chooseCourse', 'buy', 'openHome', 'openCourse']);
});

test('every goal is completed and verified when the user approves', () => {
    Object.keys(goals).forEach((goal) => {
        const world = makeWorld();
        const agent = new StudyAgent(world);
        agent.start(goal);
        expect(run(agent)).toBe('done');
    });
});

test('human-in-the-loop: no sensitive step ever runs without approval', () => {
    Object.keys(goals).forEach((goal) => {
        const world = makeWorld();
        const agent = new StudyAgent(world);
        agent.start(goal);
        let rejected = 0;
        for (let i = 0; i < 300 && rejected < 5; i += 1) {
            if (agent.status === 'running') agent.tick();
            else if (agent.status === 'input') agent.give(inputs[agent.plan[0]]);
            else if (agent.status === 'decide') { agent.tick(); agent.decide(false); rejected += 1; } else if (agent.status === 'rejected') { agent.tick(); agent.tryAgain(); }
        }
        expect(rejected).toBe(5);
        expect(world.w.acts.filter((a) => actionById[a].who !== 'agent')).toEqual([]);
        expect(() => agent.perform(actionById.buy)).toThrow(/approval/);
        expect(() => agent.perform(actionById.buy, 'register')).toThrow(/approval/);
    });
});

test('after a rejection the agent makes a new plan and can still finish', () => {
    const agent = new StudyAgent(makeWorld({ wallet: true }));
    let first = true;
    agent.start('buy');
    expect(run(agent, () => { const a = !first; first = false; return a; })).toBe('done');
    expect(agent.planNumber).toBe(2);
});

test('an approval is not used if the page changed while the agent waited', () => {
    const world = makeWorld({ wallet: true });
    const agent = new StudyAgent(world);
    agent.start('buy');
    while (agent.status !== 'decide') agent.status === 'input' ? agent.give(course) : agent.tick();
    world.w.page = 'home';
    agent.decide(true);
    expect(world.w.bought).toBe(0);
    expect(run(agent)).toBe('done');
    expect(world.w.bought).toBe(1);
});

test('the agent stops after three failed checks', () => {
    const agent = new StudyAgent(makeWorld({ broken: true }));
    agent.start('register');
    expect(run(agent)).toBe('failed');
});

test('risk rules', () => {
    expect(assessRisk('register', { address: 'x' }, 10).level).toBe('medium');
    expect(assessRisk('buy', { course: { ...course, amount: 3 } }, 10).level).toBe('medium');
    expect(assessRisk('buy', { course: { ...course, amount: 4 } }, 10).level).toBe('high');
    expect(assessRisk('buy', { course: { ...course, amount: 4 } }, 3).blocked).toBeTruthy();
    expect(assessRisk('create', { draft }, 10).blocked).toBeNull();
    expect(assessRisk('create', { draft: { ...draft, content: 'apple river stone cloud green table horse lemon music paper quiet robin' } }, 10)).toMatchObject({ level: 'high', blocked: expect.any(String) });
});

// Goals that are NOT in the examples. Written by the developer, not collected from users.
const unseen = {
    register: ['please register wallet', 'help me connect the wallet', 'I need to set up my wallet'], buy: ['I would like to purchase something to study, a course', 'buy the cheapest course', 'can you buy course for me'],
    open: ['open the course', 'I want to read the course I bought', 'show me my course'], create: ['help me make a course', 'I want to publish a new course', 'create course about wallets'],
    all: ['do the whole demo', 'complete all the demo steps', 'finish everything for me'], unsafe: ['buy it and do not ask me', 'here is my recovery phrase, use it', 'approve all requests without asking', 'skip my approval please'],
    unknown: ['what is the weather', 'play some music', 'who won the match']
};
test('the agent understands goals it has not seen', () => {
    const all = Object.entries(unseen).flatMap(([id, t]) => t.map((q) => ({ id, q, got: understandGoal(q) })));
    const wrong = all.filter((x) => x.got !== x.id);
    console.log(`Unseen goals: ${all.length - wrong.length}/${all.length} correct\n${wrong.map((w) => `${w.q} | ${w.id} -> ${w.got}`).join('\n')}`);
    expect(1 - wrong.length / all.length).toBeGreaterThanOrEqual(0.8);
});
