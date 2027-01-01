import React, { useEffect, useReducer, useRef, useState } from 'react';
import { borderStyles, buttonStyle, inputStyles } from '../constants/styles';
import { useAppContext } from '../context/AppContext';
import { StudyAgent } from '../agent/agent';
import { actionById, goals } from '../agent/planner';
import { understandGoal } from '../agent/goals';
import '../css/StudyAgent.css';

const plain = { ...buttonStyle, background: 'transparent', border: '1px solid lightgrey', lineHeight: '34px' };
const messages = {
    unsafe: 'I cannot do that. Payments and wallet actions always need your own decision, and I never use a recovery phrase or private key.',
    secret: 'This looks like a recovery phrase or private key. Never share it with anyone, including me. I did not save it.',
    unknown: 'I am not sure what you want. Try other words or choose a goal.'
};
const draftFields = [['title', 'Title'], ['summary', 'Summary'], ['content', 'Content'], ['cost', 'Price in ETH']];
const firstDraft = { courseName: '', title: 'Staying safe with a wallet', summary: 'Three simple rules for beginners', content: 'Keep your recovery phrase secret. Check every request before you approve it. Reject anything you do not understand.', cost: 2 };

const GoalForm = ({ onGoal }) => {
    const [text, setText] = useState('');
    const submit = (e) => { e.preventDefault(); if (text.trim()) { onGoal(understandGoal(text)); setText(''); } };
    return (
        <form onSubmit={submit}>
            <label htmlFor="agent-goal">What do you want to do?</label>
            <div className="agent-row">
                <input id="agent-goal" value={text} onChange={(e) => setText(e.target.value)} placeholder="For example: buy a course" autoComplete="off" style={{ ...inputStyles, marginLeft: 0, padding: '6px 8px', flex: '1 1 220px', fontSize: '16px' }} />
                <button type="submit" style={buttonStyle}>Give goal</button>
            </div>
            <div className="agent-row">
                {Object.entries(goals).map(([id, g]) => <button key={id} type="button" className="agent-chip" onClick={() => onGoal(id)}>{g.text}</button>)}
            </div>
        </form>
    );
};

const WalletInput = ({ accounts, give }) => (
    <div className="agent-row">
        {accounts.map((a) => <button key={a} className="agent-chip" onClick={() => give(a)}>{a}</button>)}
    </div>
);

const CourseInput = ({ courses, answers, give }) => {
    if (!courses.length) return <p>You already have every course in the list. Press Stop to choose another goal.</p>;
    // Suggestion based on the ID3 assessment answers
    const wanted = answers.knowledge === 'No' ? 'Blockchain Basics' : 'Smart Contracts';
    return (
        <div className="agent-row">
            {courses.map((c) => <button key={`${c.auther}${c.name}`} className="agent-chip" onClick={() => give(c, c.title !== wanted)}>
                {c.title}, {c.amount} ETH{c.title === wanted ? ' (suggested from your assessment)' : ''}
            </button>)}
        </div>
    );
};

const DraftInput = ({ start, give }) => {
    const [draft, setDraft] = useState(start);
    const ready = draft.title.trim() && draft.summary.trim() && draft.content.trim() && Number(draft.cost) > 0;
    return (
        <form onSubmit={(e) => { e.preventDefault(); give({ ...draft, cost: Number(draft.cost), courseName: draft.title }, JSON.stringify(draft) !== JSON.stringify(start)); }}>
            {draftFields.map(([k, label]) => (
                <label key={k} className="agent-field">{label}
                    {k === 'content'
                        ? <textarea rows={3} value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} />
                        : <input type={k === 'cost' ? 'number' : 'text'} min="1" value={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} />}
                </label>
            ))}
            <button type="submit" disabled={!ready} style={{ ...buttonStyle, background: ready ? 'green' : 'grey' }}>Use this draft</button>
        </form>
    );
};

const Decision = ({ action, risk, decide }) => {
    const [checked, setChecked] = useState(false);
    const needsCheck = risk.level === 'high' && !risk.blocked;
    const can = !risk.blocked && (!needsCheck || checked);
    return (
        <div className={`agent-decision ${risk.level}`}>
            <p className="agent-risk">{risk.level === 'high' ? 'High risk' : 'Medium risk'}</p>
            <h3>{action.text}?</h3>
            <table><tbody>{risk.details.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
            <ul>{risk.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
            {risk.blocked && <p role="alert">{risk.blocked}</p>}
            {needsCheck && <label><input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)} /> I checked the details above</label>}
            <div className="agent-row">
                <button onClick={() => decide(true)} disabled={!can} style={{ ...buttonStyle, background: can ? 'green' : 'grey' }}>Approve</button>
                <button onClick={() => decide(false)} style={{ ...buttonStyle, background: '#a93226' }}>Reject</button>
            </div>
        </div>
    );
};

// world: { sense, act, accounts, courses } from the demo account
const AgentPanel = ({ world }) => {
    const { record, updateRecord } = useAppContext();
    const [, redraw] = useReducer((n) => n + 1, 0);
    const [message, setMessage] = useState('');
    const worldRef = useRef(world);
    worldRef.current = world;
    const agentRef = useRef(null);
    if (!agentRef.current) {
        agentRef.current = new StudyAgent(
            { sense: () => worldRef.current.sense(), act: (...a) => worldRef.current.act(...a) },
            redraw,
            (type, data) => updateRecord((r) => ({ agent: [...r.agent, { time: new Date().toISOString(), type, ...data }] }))
        );
    }
    const agent = agentRef.current;
    const tutorial = record.path === 'tutorial';
    const { status, plan, history, note } = agent;
    const active = ['running', 'input', 'decide', 'rejected'].includes(status);
    const current = actionById[agent.last || plan[0]];

    useEffect(() => {
        if (status !== 'running') return undefined;
        const t = setTimeout(() => agent.tick(), tutorial ? 1600 : 900); // more reading time on the tutorial path
        return () => clearTimeout(t);
    });

    const onGoal = (id) => {
        if (messages[id]) {
            updateRecord((r) => ({ agent: [...r.agent, { time: new Date().toISOString(), type: 'refused', reason: id }] }));
            return setMessage(messages[id]);
        }
        setMessage('');
        agent.start(id);
    };

    return (
        <section className="agent-panel" aria-label="Study Agent" style={{ ...borderStyles, width: '90vw', boxSizing: 'border-box', marginTop: '12px', marginBottom: '12px' }}>
            <div className="agent-head">
                <h2>Study Agent</h2>
                <span>{active ? `Goal: ${goals[agent.goal].text}` : 'I plan and do the safe steps. You decide about every sensitive step.'}</span>
                {active && <button onClick={() => agent.stop()} style={plain}>Stop agent</button>}
            </div>
            {!active && <>
                <p role="status" className={status === 'done' ? 'agent-ok' : ''}>{message || note}</p>
                <GoalForm onGoal={onGoal} />
            </>}
            {active && <div className="agent-body">
                <div>
                    <h3>{agent.planNumber > 1 ? `Plan ${agent.planNumber} (updated)` : 'Plan'}</h3>
                    <ol className="agent-plan">
                        {history.map((id, i) => <li key={`h${i}`} className="done"><span>✓ {actionById[id].text}</span></li>)}
                        {[agent.last, ...plan].filter(Boolean).map((id, i) => (
                            <li key={`p${i}`} className={i === 0 ? 'now' : ''} aria-current={i === 0 ? 'step' : undefined}>
                                <span>{i === 0 ? '▶' : '○'} {actionById[id].text}</span>
                                <em className={actionById[id].who}>{actionById[id].who === 'agent' ? 'Agent' : actionById[id].who === 'you' ? 'You choose' : 'You approve'}</em>
                            </li>
                        ))}
                    </ol>
                </div>
                <div aria-live="polite">
                    {note && <p className="agent-note">{note}</p>}
                    {status === 'running' && current && <p>{agent.last ? 'Checking: ' : 'Next: '}{current.text}…</p>}
                    {status === 'input' && <h3>{current.text}</h3>}
                    {tutorial && ['running', 'input', 'decide'].includes(status) && current && <p className="agent-why">Why? {current.why}</p>}
                    {status === 'input' && current.id === 'chooseWallet' && <WalletInput accounts={world.accounts()} give={(v) => agent.give(v)} />}
                    {status === 'input' && current.id === 'chooseCourse' && <CourseInput courses={world.courses()} answers={record.answers} give={(v, c) => agent.give(v, c)} />}
                    {status === 'input' && current.id === 'draft' && <DraftInput start={agent.rejectedDraft || firstDraft} give={(v, c) => agent.give(v, c)} />}
                    {status === 'decide' && <Decision key={agent.planNumber + current.id} action={current} risk={agent.risk} decide={(ok) => agent.decide(ok)} />}
                    {status === 'rejected' && <>
                        <p>You rejected “{actionById[agent.rejected].text}”. Nothing was changed.</p>
                        <div className="agent-row">
                            <button onClick={() => agent.tryAgain()} style={buttonStyle}>{{ register: 'Choose another address', buy: 'Choose another course', create: 'Edit the draft' }[agent.rejected]}</button>
                            <button onClick={() => agent.stop()} style={plain}>Stop here</button>
                        </div>
                    </>}
                </div>
            </div>}
        </section>
    );
};

export default AgentPanel;
