// 330 survey records (names removed), stored as grouped counts: [knowledge, navigation, wallet, transaction, preference, count]
const grouped = [
  ["Missing", "No", "No", "No", "Tutorial", 1],
  ["Missing", "Yes", "Yes", "Yes", "Tutorial", 1],
  ["No", "No", "No", "No", "Tutorial", 48],
  ["No", "No", "No", "No", "dApp", 16],
  ["No", "No", "No", "Yes", "Tutorial", 16],
  ["No", "No", "No", "Yes", "dApp", 8],
  ["No", "No", "Yes", "No", "Tutorial", 15],
  ["No", "No", "Yes", "No", "dApp", 3],
  ["No", "No", "Yes", "Yes", "Tutorial", 10],
  ["No", "Yes", "No", "No", "Tutorial", 15],
  ["No", "Yes", "No", "No", "dApp", 9],
  ["No", "Yes", "No", "Yes", "Tutorial", 5],
  ["No", "Yes", "No", "Yes", "dApp", 2],
  ["No", "Yes", "Yes", "No", "Tutorial", 10],
  ["No", "Yes", "Yes", "Yes", "Tutorial", 9],
  ["No", "Yes", "Yes", "Yes", "dApp", 2],
  ["Yes", "No", "No", "No", "Tutorial", 22],
  ["Yes", "No", "No", "No", "dApp", 7],
  ["Yes", "No", "No", "Yes", "Tutorial", 1],
  ["Yes", "No", "No", "Yes", "dApp", 10],
  ["Yes", "No", "Yes", "No", "Tutorial", 9],
  ["Yes", "No", "Yes", "No", "dApp", 2],
  ["Yes", "No", "Yes", "Yes", "Tutorial", 2],
  ["Yes", "No", "Yes", "Yes", "dApp", 6],
  ["Yes", "Yes", "Missing", "Yes", "dApp", 1],
  ["Yes", "Yes", "No", "No", "Tutorial", 20],
  ["Yes", "Yes", "No", "No", "dApp", 2],
  ["Yes", "Yes", "No", "Yes", "Tutorial", 3],
  ["Yes", "Yes", "No", "Yes", "dApp", 11],
  ["Yes", "Yes", "Yes", "Missing", "dApp", 2],
  ["Yes", "Yes", "Yes", "No", "Tutorial", 11],
  ["Yes", "Yes", "Yes", "No", "dApp", 2],
  ["Yes", "Yes", "Yes", "Yes", "Tutorial", 15],
  ["Yes", "Yes", "Yes", "Yes", "dApp", 34]
]

export const trainingData = grouped.flatMap(([knowledge, navigation, wallet, transaction, preference, count]) =>
  Array.from({ length: count }, () => ({ knowledge, navigation, wallet, transaction, preference })))

// Same four questions as the 330-record survey
export const questions = [
  { key: 'knowledge', text: 'Do you have basic knowledge of decentralized applications (dApps)?' },
  { key: 'navigation', text: 'Can you navigate a dApp interface?' },
  { key: 'wallet', text: 'Have you integrated a wallet with a dApp?' },
  { key: 'transaction', text: 'Have you performed transactions using a dApp?' }
]
export const featureNames = questions.map(q => q.key)
