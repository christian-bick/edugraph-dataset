import {ast, defineRule, registerDiagnostic} from '@biomejs/runtime/plugin';
import {importFormRules} from './module-dependencies.config.js';

function unwrap(expression) {
    while (expression?.kind === 'JS_PARENTHESIZED_EXPRESSION') expression = expression.expression;
    return expression;
}

export const noLiteralUrlImport = defineRule({
    query: ast('JS_IMPORT_CALL_EXPRESSION'),
    run(node) {
        if (!importFormRules.noLiteralUrlImport) return;
        let value = unwrap(node.arguments?.args[0]);
        if (value?.kind === 'JS_STATIC_MEMBER_EXPRESSION' && value.member?.text === 'href') value = unwrap(value.object);
        if (value?.kind !== 'JS_NEW_EXPRESSION' || value.callee?.text !== 'URL') return;
        const args = value.arguments?.args;
        if (args?.length !== 2) return;
        const path = unwrap(args[0]);
        const base = unwrap(args[1]);
        if (base?.kind !== 'JS_STATIC_MEMBER_EXPRESSION' || base.member?.text !== 'url'
            || unwrap(base.object)?.kind !== 'JS_IMPORT_META_EXPRESSION') return;
        if (path?.kind === 'JS_STRING_LITERAL_EXPRESSION' || (path?.kind === 'JS_TEMPLATE_EXPRESSION'
            && path.elements.every(element => element.kind === 'JS_TEMPLATE_CHUNK_ELEMENT'))) {
            registerDiagnostic(path, 'error', 'Use the literal module specifier directly in import() so its destination can be checked.');
        }
    },
});

const typeTags = new Set(['type', 'typedef', 'param', 'arg', 'argument', 'property', 'prop', 'return', 'returns',
    'satisfies', 'throws', 'exception', 'this', 'template', 'extends', 'augments', 'implements', 'enum', 'yield', 'yields']);
const namedParameter = /^(?:\[[^\]\n]+\]|[\w.$]+)\s+(?=\{)/;
const importCall = /\bimport\s*\(/;
const importBinding = /^(?:[\w$]+\s*(?:,\s*)?)?(?:\{[^}]*\}|\*\s+as\s+[\w$]+)?\s*\bfrom\s*['"]/;

/** Skip quoted type literals and walk nested object types until the end of the tag's type. */
function typeImports(value) {
    const braced = value.startsWith('{');
    let depth = 0;
    for (let i = 0; i < value.length; i++) {
        const char = value[i];
        if (char === '"' || char === "'" || char === '`') {
            while (++i < value.length && value[i] !== char) if (value[i] === '\\') i++;
        } else if (char === '{') depth++;
        else if (char === '}' && --depth === 0 && braced) return false;
        else if (!braced && /\s/.test(char) && /^\s+-\s/.test(value.slice(i))) return false;
        else if (char === 'i' && !/[\w$.]/.test(value[i - 1] ?? '') && /^import\s*\(\s*['"`]/.test(value.slice(i))) {
            if (braced || /(?:^|[([{<|&:,?=]|\b(?:typeof|keyof|extends|readonly))\s*$/.test(value.slice(0, i))) return true;
        }
    }
    return false;
}

function importsInDoc(comment) {
    if (!comment.startsWith('/**') || !comment.includes('import')) return false;
    const body = comment.slice(3, -2).replace(/^[\t ]*\* ?/gm, '');
    const tags = [...body.matchAll(/^[\t ]*@(\w+)\b/gm)];
    for (const [index, tag] of tags.entries()) {
        let value = body.slice(tag.index + tag[0].length, tags[index + 1]?.index).trimStart();
        if (tag[1] === 'import' && importBinding.test(value)) return true;
        if (!typeTags.has(tag[1]) || !importCall.test(value)) continue;
        if (['param', 'arg', 'argument', 'property', 'prop'].includes(tag[1])) value = value.replace(namedParameter, '');
        if ((value.startsWith('{') || tag[1] === 'type' || tag[1] === 'satisfies') && typeImports(value)) return true;
    }
    return false;
}

function checkComment(piece) {
    if (importsInDoc(piece.text)) registerDiagnostic(piece, 'error',
        'Use a TypeScript import type declaration for this dependency. Convert a JavaScript module to TypeScript if it needs the imported type.');
}

/** Keep token traversal confined to files that can contain an interior JSDoc import. */
function mightContainDocImport(text) {
    let start = text.indexOf('/**');
    while (start !== -1) {
        const end = text.indexOf('*/', start + 2);
        if (end === -1) return false;
        const block = text.slice(start, end);
        if (block.includes('@import') || importCall.test(block)) return true;
        start = text.indexOf('/**', end + 2);
    }
    return false;
}

export const noJsdocTypeImport = defineRule({
    query: ast('JS_MODULE', 'JS_SCRIPT'),
    run(root) {
        if (!importFormRules.noJsdocTypeImport) return;
        if (!mightContainDocImport(root.text)) {
            // A node's trimmed text omits its first token's leading and last token's trailing comments.
            root.leadingTrivia().forEach(checkComment);
            root.trailingTrivia().forEach(checkComment);
            return;
        }
        const walk = element => {
            if (element.childrenWithTokens) element.childrenWithTokens().forEach(walk);
            else {
                element.leadingComments().forEach(checkComment);
                element.trailingComments().forEach(checkComment);
            }
        };
        walk(root);
    },
});
