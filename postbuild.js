const fs = require('fs');
const path = require('path');
const postcss = require('postcss');

const ROOT = ':where(.np-root)';

const filePath = path.resolve(__dirname, 'dist/styles.css');

if (!fs.existsSync(filePath)) {
    throw new Error(`Expected ${filePath} to exist after build.`);
}

const isKeyframe = (rule) => {
    return rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)
}

const isOnlyVariables = (rule) => {
    return rule.nodes.every((node) => node.type === 'comment' || (node.type === 'decl' && node.prop.startsWith('--')))
}

const scopeSelector = (selector) => {
    switch (selector) {
        case 'html':
        case ':host':
            return ROOT;
        case '*':
            return ':where(.np-root, .np-root *)';
        default:
            return `${ROOT} ${selector}`;
    }
};

const root = postcss.parse(fs.readFileSync(filePath, 'utf8'), { from: filePath });

root.walkRules((rule) => {
    if (isKeyframe(rule) || isOnlyVariables(rule)) {
        return;
    }

    // Defer body margin and line height to consumer
    if (rule.selector === 'body') {
        rule.remove();
        return;
    }

    rule.selectors = [
        ...new Set(rule.selectors.map((selector) => (/\.-?np-|\\:-?np-/.test(selector) ? selector : scopeSelector(selector)))),
    ];
});

fs.writeFileSync(filePath, `@layer nodes {\n${root.toString()}\n}`);
