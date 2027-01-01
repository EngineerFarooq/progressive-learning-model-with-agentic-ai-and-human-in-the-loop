# StudyChain, Group C: ID3, Study Guide chatbot and human-in-the-loop agentic AI

Based on [StudyChain](https://github.com/EngineerFarooq/dApp-Study-chain-). The theme, lessons and demo steps are the same as in Group B. Group C adds the Study Agent:

1. **ID3 assessment** replaces the 10-question survey. The decision tree is trained in the browser on 330 survey records (names removed) and asks one question at a time.
2. **Study Guide**, an AI chatbot, is available after the assessment. It answers questions.
3. **Study Agent** (agentic AI with a human in the loop) works in the demo account. It acts, but the user decides.

## Study Agent

Goal → plan → safe steps → risk assessment → **human decision** → verification → new plan if needed

| Step | Who |
|---|---|
| Open pages, switch role, open a bought course | Agent alone |
| Choose a wallet address, choose a course, edit the course draft | User |
| Register the wallet, pay for a course, publish a course | Agent, only after the user approves |

- **Planning:** every action has a precondition and an effect. A breadth-first search finds the shortest plan from the current state, so a goal such as "open my course" also includes registering and buying when they are missing.
- **Risk:** sensitive steps are medium risk. A price above 30% of the demo balance is high risk and needs an extra check box. A request is blocked if the balance is too low or the text contains a recovery phrase.
- **Re-planning:** after a rejection, a changed page or a failed check. The agent stops after three failed checks.
- **Limits:** it is rule-based, not a large language model, and knows only the demo goals. The user can stop it or use the menu at any time.

## Flow

Participant ID → ID3 assessment → lessons (tutorial path) or straight on (direct path) → virtual tour → demo account with Study Agent → experience survey → save study record

- **Tutorial path:** one lesson for each topic answered "No", opened one after another. Other lessons are optional.
- **Direct path:** all lessons are optional. ID3 gives this path when the user has both dApp knowledge and transaction experience.

## Run

    npm install
    npm start          # http://localhost:3000
    npm test
    npm run build      # static website in /build

The study needs only these commands. The demo account is simulated: no MetaMask, no real money. Login and the real app (after the survey) still need Ganache, `npm run contract` and `npm run server`, as in the original project.

## Before collecting data

- Replace `surveyUrl` in `src/constants/constants.js` with the form for Group C.
- Participant IDs are `C001` to `C999`. Press **Save study record** (CSV and JSON), then **Start next participant**.

## How the parts work

| Part | File | Method |
|---|---|---|
| ID3 | `src/ml/id3.js`, `src/ml/assessment.js` | Entropy and information gain, no pruning |
| Data | `src/ml/survey330.js` | 330 records, 4 Yes/No features |
| Chatbot | `src/chatbot/` | TF-IDF intent classifier with cosine similarity. Answers depend on the ID3 path and the current page |
| Agent planner | `src/agent/planner.js` | Preconditions, effects, breadth-first search |
| Agent loop and approval gate | `src/agent/agent.js` | Sense, plan, act, verify, re-plan |
| Risk rules | `src/agent/risk.js` | Fixed rules with reasons |
| Goal understanding | `src/agent/goals.js` | Same classifier as the chatbot |
| Study record | `src/study/record.js` | Saved only in the browser until downloaded |

ID3: 77.27% accuracy in 10-fold cross-validation. Chatbot: 56 of 60 unseen questions classified correctly; the developer wrote these questions, so this is not a result from real users. Agent goals: 22 of 22 unseen goal sentences, also written by the developer. The chatbot is **not** a large language model: its answers are fixed, so every participant receives the same information. The record stores only the topic of each question, never the typed text.

The passwords in `server/server.js` are stored as plain text, as in the original. Do not use real passwords.
