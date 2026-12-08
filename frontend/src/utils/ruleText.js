/**
 * #147 FE9 (frame 6-2): a completion rule (T105) as one line:
 * "Sensoren UND Server UND (Protokoll ODER Präsentation)". Groups inside a
 * group are bracketed; NOT stands in front of its operand. `t` translates
 * the operator keys rule.AND, rule.OR, rule.XOR and rule.NOT.
 */
// written out, so check:i18n sees every key in use
const OPERATOR_KEYS = { AND: 'rule.AND', OR: 'rule.OR', XOR: 'rule.XOR', NOT: 'rule.NOT' };

export function ruleText(rule, tasks, t) {
    if (!rule) return '';
    // the seed and older rules keep the ids as strings ("21")
    const titleOf = (id) => tasks.find((task) => Number(task.task_id) === Number(id))?.title ?? `#${id}`;
    const write = (node, nested) => {
        if (node.type === 'leaf') return titleOf(node.task_id);
        const word = t(OPERATOR_KEYS[node.operator] ?? node.operator);
        if (node.operator === 'NOT') return `${word} ${write(node.operands[0], true)}`;
        const text = node.operands.map((operand) => write(operand, true)).join(` ${word} `);
        return nested ? `(${text})` : text;
    };
    return write(rule, false);
}
