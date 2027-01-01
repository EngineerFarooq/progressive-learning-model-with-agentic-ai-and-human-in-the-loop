// Study record of one participant. It stays in this browser until the researcher saves it.
import { lessons, demoSteps } from './lessons';

const KEY = 'studychain-group-c';
export const VERSION = 'C-5.0.0';
export const blank = () => ({ version: VERSION, participantId: '', startedAt: null, finishedAt: null, answers: {}, order: [], path: null, result: null, lessons: {}, demo: {}, demoBy: {}, agent: [], chat: [], events: [], saved: false });
export const load = () => {
    try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return blank(); }
};
export const save = (r) => { try { localStorage.setItem(KEY, JSON.stringify(r)); } catch { /* storage not available */ } };
export const clear = () => { try { localStorage.removeItem(KEY); } catch { /* storage not available */ } };
export const validId = (id) => /^C(?!000)\d{3}$/.test(id); // C001 to C999

const secs = (a, b) => (a && b ? Math.round((new Date(b) - new Date(a)) / 1000) : '');
export const toRow = (r) => {
    const row = { participantId: r.participantId, group: 'C', version: r.version, startedAt: r.startedAt, finishedAt: r.finishedAt, totalSeconds: secs(r.startedAt, r.finishedAt) };
    ['knowledge', 'navigation', 'wallet', 'transaction'].forEach((f) => { row[f] = r.answers[f] || ''; });
    row.id3QuestionOrder = r.order.join(' > ');
    row.id3Path = r.path || '';
    lessons.forEach((l) => { row[`lesson_${l.id}`] = r.lessons[l.id]?.done ? 1 : 0; row[`lesson_${l.id}_errors`] = r.lessons[l.id]?.errors || 0; });
    demoSteps.forEach((s) => { row[`demo_${s.id}`] = r.demo[s.id] ? 1 : 0; row[`demo_${s.id}_by`] = r.demoBy[s.id] || ''; });
    row.demoSeconds = secs(r.demoStartedAt, r.finishedAt);
    row.chatQuestions = r.chat.length;
    row.chatNotUnderstood = r.chat.filter((c) => c.intent === 'unknown').length;
    row.chatTopics = r.chat.map((c) => c.intent).join(' ');
    const agent = (type, test = () => true) => r.agent.filter((e) => e.type === type && test(e));
    const decisions = agent('decision');
    row.agentGoals = agent('goal').map((e) => e.goal).join(' ');
    row.agentGoalsDone = agent('end', (e) => e.status === 'done').length;
    row.agentGoalsStopped = agent('end', (e) => e.status === 'stopped').length;
    row.agentGoalsFailed = agent('end', (e) => e.status === 'failed').length;
    row.agentPlans = agent('plan').length;
    row.agentReplans = agent('plan', (e) => e.again).length;
    row.agentAutomaticSteps = agent('act', (e) => e.by === 'agent').length;
    row.agentApproved = decisions.filter((e) => e.approved).length;
    row.agentRejected = decisions.filter((e) => !e.approved).length;
    row.agentHighRiskApproved = decisions.filter((e) => e.approved && e.risk === 'high').length;
    row.agentHighRiskRejected = decisions.filter((e) => !e.approved && e.risk === 'high').length;
    row.agentDecisionSeconds = decisions.length ? (decisions.reduce((s, e) => s + e.seconds, 0) / decisions.length).toFixed(1) : '';
    row.agentInputsChanged = agent('input', (e) => e.changed).length;
    row.agentRequestsRefused = agent('refused', (e) => e.reason !== 'unknown').length;
    return row;
};
export const toCSV = (row) => [Object.keys(row), Object.values(row)].map((line) => line.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
export const download = (name, text, type) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
