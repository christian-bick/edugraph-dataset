import {ast, defineRule, registerDiagnostic} from '@biomejs/runtime/plugin';
import {
    allowedDependencies, explicitDependencyPaths, forbiddenTargets, moduleRoles, packageRoles, sameOwnerDependencies, typeOnlyDependencies,
} from './module-dependencies.config.js';

// Biome 2.6.10 supplies an absolute importer. The module-initialization frame
// identifies this plugin's own path so every importer uses the same checkout root.
function rootFromModuleLocation(stack) {
    const frame = stack?.match(/^\s*at <main> \((.*)[\\/]lint[\\/]module-dependencies\.js:\d+:\d+\)\r?$/m);
    if (!frame) throw new Error('Cannot locate lint/module-dependencies.js. Update its module-location lookup for this Biome version.');
    return frame[1].replaceAll('\\', '/') + '/';
}

const root = rootFromModuleLocation(new Error().stack);
const windows = /^[a-z]:\//i.test(root) || root.startsWith('//');
const pathKey = path => windows ? path.toLowerCase() : path;
const rootKey = pathKey(root);
const localRoles = windows ? moduleRoles.map(role => ({
    ...role, test: new RegExp(role.test, role.test.ignoreCase ? role.test.flags : role.test.flags + 'i'),
})) : moduleRoles;

function projectPath(file) {
    const normalized = file.replaceAll('\\', '/');
    return pathKey(normalized).startsWith(rootKey) ? normalized.slice(root.length) : undefined;
}

function moduleLiteral(node) {
    if (node.kind === 'JS_MODULE_SOURCE') return node.parent.kind === 'TS_EXTERNAL_MODULE_DECLARATION' ? undefined : node;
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

// Biome exposes literal token text. Decode JS escapes before classifying a module name.
const escapeChars = {b: '\b', f: '\f', n: '\n', r: '\r', t: '\t', v: '\v'};
function literalValue(literal) {
    const raw = literal.text.slice(1, -1);
    if (!raw.includes('\\')) return raw;
    return raw.replace(/\\(?:\r\n|[\r\n\u2028\u2029]|x([\da-fA-F]{2})|u([\da-fA-F]{4})|u\{([\da-fA-F]{1,6})\}|([0-3][0-7]{0,2}|[4-7][0-7]?)|([\s\S]))/g,
        (_, hex, unicode, codepoint, octal, char) => {
            if (hex || unicode || codepoint) return String.fromCodePoint(parseInt(hex ?? unicode ?? codepoint, 16));
            if (octal) return String.fromCharCode(parseInt(octal, 8));
            return escapeChars[char] ?? char ?? '';
        });
}

function moduleTarget(specifier, importer) {
    let path = specifier.split(/[?#]/, 1)[0];
    if (windows) path = path.replaceAll('\\', '/');
    if (path.startsWith('/@fs/') || path.startsWith('file:///')) {
        try {
            path = decodeURIComponent(path.replace(/^(?:\/@fs|file:\/\/)/, ''));
        } catch { return; }
        path = '/' + path.replace(/^\/+/, '');
        if (windows) path = path.replace(/^\/(?=[a-z]:\/)/i, '');
        if (!pathKey(path).startsWith(rootKey)) return;
    }
    let base = [];
    if (pathKey(path).startsWith(rootKey)) {
        path = path.slice(rootKey.length);
    } else if (path.startsWith('/')) {
        // Vite serves src/ at /, including its /scripts/ entry points.
        path = 'src' + path;
    } else if (/^\.{1,2}(?:\/|$)/.test(path)) {
        base = importer.split('/').slice(0, -1);
    } else {
        if (!specifier || /^[a-z]:\//i.test(path)) return;
        return {name: path || specifier, roles: packageRoles};
    }
    for (const part of path.split('/')) {
        if (part === '..') {
            if (!base.length) return;
            base.pop();
        } else if (part && part !== '.') base.push(part);
    }
    return {name: base.join('/'), roles: localRoles};
}

function explicitTypeOnly(node) {
    if (node.kind === 'TS_IMPORT_TYPE_ARGUMENTS') return true;
    if (node.kind !== 'JS_MODULE_SOURCE') return false;
    const clause = node.parent.kind === 'TS_EXTERNAL_MODULE_REFERENCE' ? node.parent.parent : node.parent;
    const children = clause.childrenWithTokens();
    if (children.some(child => child.kind === 'TYPE_KW')) return true;
    let list;
    if (clause.kind === 'JS_IMPORT_NAMED_CLAUSE') {
        const named = children.find(child => child.kind === 'JS_NAMED_IMPORT_SPECIFIERS');
        list = named?.childrenWithTokens().find(child => child.kind === 'JS_NAMED_IMPORT_SPECIFIER_LIST');
    } else if (clause.kind === 'JS_EXPORT_NAMED_FROM_CLAUSE') {
        list = children.find(child => child.kind === 'JS_EXPORT_NAMED_FROM_SPECIFIER_LIST');
    }
    const items = list?.childrenWithTokens().filter(child => child.childrenWithTokens);
    return !!items?.length && items.every(item => item.childrenWithTokens()[0].kind === 'TYPE_KW');
}

const roleFor = (name, roles) => roles.find(role => role.test.test(name));

export const moduleDependencies = defineRule({
    query: ast('JS_MODULE_SOURCE', 'TS_IMPORT_TYPE_ARGUMENTS', 'JS_IMPORT_CALL_EXPRESSION', 'JS_CALL_EXPRESSION'),
    run(node, {filePath}) {
        const literal = moduleLiteral(node);
        if (!literal) return;
        const importer = projectPath(filePath);
        if (!importer) return;
        const target = moduleTarget(literalValue(literal), importer);
        if (!target) return;
        const source = roleFor(importer, localRoles);
        const sourceRole = source.importerRole ?? source.name;
        const targetRole = roleFor(target.name, target.roles).name;
        const forbidden = forbiddenTargets.find(row => row.role === targetRole && !row.exceptFrom?.includes(sourceRole));
        if (forbidden) {
            registerDiagnostic(literal, 'error', forbidden.message.replaceAll('{target}', target.name)
                .replaceAll('{sourceRole}', sourceRole).replaceAll('{targetRole}', targetRole));
        } else if (!allowedDependencies[sourceRole]?.includes(targetRole)
            && !(typeOnlyDependencies[sourceRole]?.includes(targetRole) && explicitTypeOnly(node))) {
            registerDiagnostic(literal, 'error', `Module role ${sourceRole} cannot import ${target.name} (${targetRole}).`);
        } else {
            const explicitPath = explicitDependencyPaths.find(row => row.from.includes(sourceRole) && row.to.includes(targetRole));
            if (explicitPath && !explicitPath.path.test(pathKey(target.name))) {
                registerDiagnostic(literal, 'error', explicitPath.message);
                return;
            }
            const restriction = sameOwnerDependencies.find(row => row.from.includes(sourceRole) && row.to.includes(targetRole));
            if (!restriction) return;
            const owner = restriction.owner.exec(pathKey(importer))?.[1];
            if (!owner || owner !== restriction.owner.exec(pathKey(target.name))?.[1]) {
                registerDiagnostic(literal, 'error', `Module role ${sourceRole} can import ${target.name} (${targetRole}) only within its own module directory.`);
            }
        }
    },
});
