// Study Agent: goal -> plan -> safe steps -> risk assessment -> human decision -> verification -> re-planning.
//
// world.sense() returns the real state of the demo account: { wallet, role, page, bought, opened, created, balance }
//               (bought, opened and created are counts).
// world.act(actionId, input) changes the demo account.
import { actionById, makePlan, reached, goals } from './planner';
import { assessRisk } from './risk';

const MAX_FAILURES = 3;
const noInput = () => ({ address: null, course: null, draft: null });

export class StudyAgent {
    constructor(world, onChange = () => {}, log = () => {}) {
        this.world = world;
        this.onChange = onChange;
        this.log = log;
        this.reset();
    }

    reset() {
        // status: idle | running | input | decide | rejected | done | stopped | failed
        Object.assign(this, { status: 'idle', goal: null, plan: [], history: [], input: noInput(), risk: null, planNumber: 0, note: '', failures: 0, last: null });
    }

    // The state used for planning. It always comes from the real demo account, not from the agent's own memory.
    state() {
        const w = this.world.sense();
        return {
            wallet: w.wallet, role: w.role, page: w.page, has: w.bought > 0,
            bought: w.bought > this.base.bought, opened: w.opened > this.base.opened, created: w.created > this.base.created,
            address: !!this.input.address, course: !!this.input.course, draft: !!this.input.draft
        };
    }

    set(change) { Object.assign(this, change); this.onChange(); }

    start(goal) {
        this.reset();
        const w = this.world.sense();
        // "all" counts what is already finished. Any other goal means "do it once more".
        this.base = goal === 'all' ? { bought: 0, opened: 0, created: 0 } : { bought: w.bought, opened: w.opened, created: w.created };
        this.goal = goal;
        this.log('goal', { goal });
        if (reached(goal, this.state())) return this.finish('This is already done. ');
        this.replan('');
    }

    replan(note) {
        const plan = makePlan(this.goal, this.state());
        if (!plan) return this.end('failed', 'I could not find a way to do this. You can use the menu at the top.');
        this.log('plan', { goal: this.goal, steps: plan.join(' > '), again: this.planNumber > 0 });
        this.last = null;
        this.set({ plan, planNumber: this.planNumber + 1, note, status: 'running', risk: null });
    }

    // One step. Called by the page with a short pause, so the user can follow.
    tick() {
        if (this.status !== 'running') return;
        const s = this.state();
        // Verification: did the last step really change the demo account?
        if (this.last) {
            const ok = Object.entries(actionById[this.last].eff).every(([k, v]) => s[k] === v);
            this.log('verify', { step: this.last, ok });
            if (!ok) {
                this.failures += 1;
                if (this.failures >= MAX_FAILURES) return this.end('failed', 'A step did not work several times, so I stopped. You can use the menu at the top.');
                return this.replan('The last step did not work as expected, so I made a new plan.');
            }
            this.history.push(this.last);
            this.last = null;
        }
        if (reached(this.goal, s)) return this.finish('');
        const action = actionById[this.plan[0]];
        if (!action || !action.pre(s)) return this.replan('Something changed on the page, so I made a new plan.');
        if (action.who === 'you') return this.set({ status: 'input' });
        if (action.who === 'decide') {
            this.askedAt = Date.now();
            return this.set({ status: 'decide', risk: assessRisk(action.id, this.input, this.world.sense().balance) });
        }
        this.perform(action);
    }

    // The only place where the agent changes the demo account.
    perform(action, approval) {
        if (action.who !== 'agent' && approval !== action.id) throw new Error(`"${action.id}" needs the user's approval`);
        this.world.act(action.id, this.input);
        this.log('act', { step: action.id, by: action.who === 'agent' ? 'agent' : 'agent-after-approval' });
        this.last = action.id;
        this.set({ plan: this.plan.slice(1), status: 'running', risk: null });
    }

    give(value, changed) { // the user's choice or edited draft
        if (this.status !== 'input') return;
        const id = this.plan[0];
        const key = { chooseWallet: 'address', chooseCourse: 'course', draft: 'draft' }[id];
        this.input = { ...this.input, [key]: value };
        this.log('input', { step: id, changed: !!changed });
        this.history.push(id);
        this.set({ plan: this.plan.slice(1), status: 'running', note: '' });
    }

    decide(approve) {
        if (this.status !== 'decide' || (approve && this.risk.blocked)) return;
        const action = actionById[this.plan[0]];
        this.log('decision', { step: action.id, risk: this.risk.level, approved: approve, seconds: Math.round((Date.now() - this.askedAt) / 1000) });
        if (approve) {
            // The page may have changed while the agent was waiting. Then the approval is not used.
            if (!action.pre(this.state())) return this.replan('The page changed while I was waiting, so I made a new plan and will ask you again.');
            return this.perform(action, action.id);
        }
        const key = { register: 'address', buy: 'course', create: 'draft' }[action.id];
        this.rejectedDraft = action.id === 'create' ? this.input.draft : null;
        this.input = { ...this.input, [key]: null };
        this.set({ status: 'rejected', risk: null, rejected: action.id });
    }

    tryAgain() {
        if (this.status !== 'rejected') return;
        this.history = this.history.slice(0, -1); // the input that led to the rejected request
        this.replan('You rejected the request, so I made a new plan.');
    }

    stop() {
        if (!['running', 'input', 'decide', 'rejected'].includes(this.status)) return;
        this.end('stopped', 'Stopped. Nothing else was changed. You can give me a new goal or use the menu at the top.');
    }

    finish(prefix) { this.end('done', `${prefix}${goals[this.goal].done}`); }

    end(status, note) {
        this.log('end', { goal: this.goal, status });
        this.set({ status, note, plan: status === 'done' ? [] : this.plan, risk: null });
    }
}
