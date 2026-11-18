import { ruleText } from './ruleText'

// #147 FE9 (frame 6-2): the completion rule as one line, e.g. "A UND B UND (C ODER D)"
describe('ruleText', () => {
  const tasks = [
    { task_id: 1, title: 'Sensoren' }, { task_id: 2, title: 'Server' },
    { task_id: 3, title: 'Protokoll' }, { task_id: 4, title: 'Präsentation' },
  ]
  const leaf = (id) => ({ type: 'leaf', task_id: id })
  const op = (operator, ...operands) => ({ type: 'operator', operator, operands })
  const labels = { AND: 'UND', OR: 'ODER', XOR: 'XOR', NOT: 'NICHT' }
  const t = (key) => labels[key.split('.').pop()]

  it('writes the tree with brackets around nested groups', () => {
    expect(ruleText(op('AND', leaf(1), leaf(2), op('OR', leaf(3), leaf(4))), tasks, t)).toBe('Sensoren UND Server UND (Protokoll ODER Präsentation)')
  })

  it('puts NOT in front and names an unknown task by its number', () => {
    expect(ruleText(op('AND', op('NOT', leaf(1)), leaf(9)), tasks, t)).toBe('NICHT Sensoren UND #9')
  })

  // the seed and older rules keep the ids as strings ("21")
  it('finds a task whose id the rule keeps as a string', () => {
    expect(ruleText(op('OR', { type: 'leaf', task_id: '1' }, leaf(2)), tasks, t)).toBe('Sensoren ODER Server')
  })

  it('gives an empty text without a rule', () => {
    expect(ruleText(null, tasks, t)).toBe('')
  })
})
