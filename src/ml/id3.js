// ID3: entropy -> information gain -> recursive split. A blank answer is its own category ("Missing").
const count = (rows, key) => rows.reduce((a, r) => ({ ...a, [r[key]]: (a[r[key]] || 0) + 1 }), {})

export function entropy(rows, label) {
  return Object.values(count(rows, label)).reduce((s, n) => s - (n / rows.length) * Math.log2(n / rows.length), 0)
}

const split = (rows, feature) => {
  const groups = {}
  for (const r of rows) (groups[r[feature]] ||= []).push(r)
  return groups
}

export function informationGain(rows, feature, label) {
  return entropy(rows, label) - Object.values(split(rows, feature))
    .reduce((s, g) => s + (g.length / rows.length) * entropy(g, label), 0)
}

export function trainID3(rows, features, label) {
  const counts = count(rows, label)
  const majority = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0]
  if (Object.keys(counts).length === 1 || !features.length) return { leaf: true, label: majority, counts }
  const best = features.map(f => [f, informationGain(rows, f, label)]).sort((a, b) => b[1] - a[1])[0][0]
  const branches = {}
  for (const [value, group] of Object.entries(split(rows, best)))
    branches[value] = trainID3(group, features.filter(f => f !== best), label)
  return { leaf: false, feature: best, label: majority, counts, branches }
}

export function predictID3(tree, sample) {
  const path = []
  let node = tree
  while (!node.leaf) {
    const value = sample[node.feature] ?? 'Missing'
    path.push(`${node.feature} = ${value}`)
    if (!node.branches[value]) break
    node = node.branches[value]
  }
  return { label: node.label, path, counts: node.counts }
}
