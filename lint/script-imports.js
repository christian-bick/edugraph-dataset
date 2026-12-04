import {ast, defineRule, registerDiagnostic} from '@biomejs/runtime/plugin';

// Biome 2.6.10 supplies an absolute importer. The module-initialization frame
// identifies this plugin's own path so every importer uses the same checkout root.
function rootFromModuleLocation(stack) {
    const frame = stack?.match(/^\s*at <main> \((.*)[\\/]lint[\\/]script-imports\.js:\d+:\d+\)\r?$/m);
    if (!frame) throw new Error('Cannot locate lint/script-imports.js. Update its module-location lookup for this Biome version.');
    return frame[1].replaceAll('\\', '/') + '/';
}

const root = rootFromModuleLocation(new Error().stack);
const windows = /^[a-z]:\//i.test(root) || root.startsWith('//');
const pathKey = path => windows ? path.replaceAll('\\', '/').toLowerCase() : path;
const rootKey = pathKey(root);

function moduleLiteral(node) {
    if (node.kind === 'JS_MODULE_SOURCE') return node;
    if (node.kind === 'TS_IMPORT_TYPE_ARGUMENTS') return node.argument;
    if (node.kind === 'JS_CALL_EXPRESSION') {
        const callee = node.callee;
        const isModuleRequire = callee?.kind === 'JS_STATIC_MEMBER_EXPRESSION'
            && callee.object?.text === 'module' && callee.member?.text === 'require';
        if (callee?.text !== 'require' && !isModuleRequire) return;
    }
    const arg = node.arguments?.args[0];
    if (arg?.kind === 'JS_STRING_LITERAL_EXPRESSION') return arg;
    if (arg?.kind === 'JS_TEMPLATE_EXPRESSION' && !arg.tag
        && arg.elements.every(element => element.kind === 'JS_TEMPLATE_CHUNK_ELEMENT')) return arg;
}

function scriptTarget(specifier, importer) {
    let path = pathKey(specifier.split(/[?#]/, 1)[0]);
    if (path.startsWith('/@fs/') || path.startsWith('file:///')) {
        try {
            path = decodeURIComponent(path.replace(/^(?:\/@fs|file:\/\/)/, ''));
        } catch { return; }
        path = '/' + path.replace(/^\/+/, '');
        if (windows) path = path.replace(/^\/(?=[a-z]:\/)/i, '').toLowerCase();
        if (!path.startsWith(rootKey)) return;
    }
    let base = [];
    if (path.startsWith(rootKey)) {
        path = path.slice(rootKey.length);
    } else if (path.startsWith('/')) {
        // Vite serves src/ at /, including its /scripts/ entry points.
        path = 'src' + path;
    } else if (/^\.{1,2}(?:\/|$)/.test(path)) {
        const file = pathKey(importer);
        if (!file.startsWith(rootKey)) return;
        base = file.slice(rootKey.length).split('/').slice(0, -1);
    } else {
        return;
    }
    for (const part of path.split('/')) {
        if (part === '..') {
            if (!base.length) return;
            base.pop();
        } else if (part && part !== '.') base.push(part);
    }
    if (base[0] === 'scripts' || (base[0] === 'src' && base[1] === 'scripts')) return base.join('/');
}

export const noScriptImports = defineRule({
    query: ast('JS_MODULE_SOURCE', 'TS_IMPORT_TYPE_ARGUMENTS', 'JS_IMPORT_CALL_EXPRESSION', 'JS_CALL_EXPRESSION'),
    run(node, {filePath}) {
        const literal = moduleLiteral(node);
        if (!literal) return;
        const target = scriptTarget(literal.text.slice(1, -1), filePath);
        if (target) registerDiagnostic(literal, 'error',
            `Imports script ${target}. Invoke the command or move the shared operation to src/lib/.`);
    },
});
