import {realpathSync} from 'node:fs';
import {dirname, isAbsolute, relative, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import type {Rule} from 'eslint';
import ts from 'typescript';

export const SCRIPT_IMPORT_GLOB = '**/*.{[cmCM][jtJT][sS],[jtJT][sS],[jtJT][sS][xX]}';

export function isScriptImportSource(file: string): boolean {
    return /\.(?:[cm]?[jt]s|[jt]sx)$/i.test(file);
}

const slash = (path: string) => path.replaceAll('\\', '/');
const caseKey = (path: string) => ts.sys.useCaseSensitiveFileNames ? path : path.toLowerCase();

export function isScriptDirectoryFile(file: string): boolean {
    const path = caseKey(slash(file).replace(/^\.\//, ''));
    return path.startsWith('src/scripts/') || path.startsWith('scripts/');
}

function importLiteral(node: ts.Node): ts.StringLiteralLike | undefined {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node) || ts.isJSDocImportTag(node)) {
        const value = node.moduleSpecifier;
        if (value && ts.isStringLiteralLike(value)) return value;
    }
    if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)
        && ts.isStringLiteralLike(node.argument.literal)) return node.argument.literal;
    if (ts.isExternalModuleReference(node) && ts.isStringLiteralLike(node.expression)) return node.expression;
    if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword
        || (ts.isIdentifier(node.expression) && node.expression.text === 'require')
        || (ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === 'require'
            && ts.isIdentifier(node.expression.expression) && node.expression.expression.text === 'module'))) {
        let argument = node.arguments[0];
        if (argument && ts.isStringLiteralLike(argument)) return argument;
        if (argument && ts.isPropertyAccessExpression(argument) && argument.name.text === 'href') argument = argument.expression;
        if (argument && ts.isNewExpression(argument) && ts.isIdentifier(argument.expression)
            && argument.expression.text === 'URL' && argument.arguments?.length === 2) {
            const [literal, base] = argument.arguments;
            if (ts.isStringLiteralLike(literal) && ts.isPropertyAccessExpression(base) && base.name.text === 'url'
                && ts.isMetaProperty(base.expression) && base.expression.keywordToken === ts.SyntaxKind.ImportKeyword) return literal;
        }
    }
    return undefined;
}

/** Match TS bundler resolution, Vite's src root, explicit asset imports and file URLs. */
function scriptResolver(root: string, importer: string) {
    const config = ts.readConfigFile(resolve(root, 'tsconfig.json'), ts.sys.readFile).config;
    const parsed = ts.parseJsonConfigFileContent(config ?? {}, {...ts.sys, readDirectory: () => []}, root);
    const options = {moduleResolution: ts.ModuleResolutionKind.Bundler, allowJs: true, resolveJsonModule: true, ...parsed.options};
    const cache = ts.createModuleResolutionCache(root, caseKey, options);
    return (literal: ts.StringLiteralLike): string | undefined => {
        let value = literal.text;
        try {
            if (ts.isNewExpression(literal.parent)) value = new URL(value, pathToFileURL(importer)).href;
            if (value.startsWith('file:')) value = fileURLToPath(value);
            else {
                if (!value.startsWith('#')) value = value.split(/[?#]/, 1)[0];
                if (value.startsWith('/@fs/')) {
                    value = value.slice('/@fs/'.length);
                    if (!isAbsolute(value)) value = '/' + value;
                } else if (value.startsWith('/') && (relative(root, value).startsWith('..') || isAbsolute(relative(root, value)))) {
                    value = resolve(root, 'src', '.' + value);
                }
            }
        } catch { return undefined; }
        const local = isAbsolute(value) || value.startsWith('.') ? resolve(dirname(importer), value) : undefined;
        const explicit = local && /\.(?:[cm]?ts|tsx)$/i.test(value) && ts.sys.fileExists(local);
        const file = explicit ? local : ts.resolveModuleName(value, importer, options, ts.sys, cache).resolvedModule?.resolvedFileName ?? local;
        if (!file || !ts.sys.fileExists(file)) return undefined;
        const canonical = slash(relative(root, realpathSync.native(file)));
        const requested = slash(relative(root, file));
        if (isScriptDirectoryFile(canonical)) return canonical;
        if (isScriptDirectoryFile(requested)) return requested;
        return undefined;
    };
}

export const noScriptImports: Rule.RuleModule = {
    meta: {
        type: 'problem',
        docs: {description: 'Keep command entry points out of module dependencies.'},
        schema: [],
        messages: {script: 'Imports script {{target}}. Invoke the command or move the shared operation to src/lib/.'},
    },
    create(context) {
        const source = context.sourceCode;
        const nodes: WeakMap<object, ts.Node> = source.parserServices.esTreeNodeToTSNodeMap;
        const importer = context.physicalFilename;
        const configuredRoot = context.settings['edugraph/repositoryRoot'];
        const root = typeof configuredRoot === 'string' ? configuredRoot : context.cwd;
        let resolveTarget: ReturnType<typeof scriptResolver> | undefined;
        const inspect = (node: ts.Node): void => {
            const literal = importLiteral(node);
            if (!literal) return;
            resolveTarget ??= scriptResolver(root, importer);
            const target = resolveTarget(literal);
            if (target) context.report({
                loc: {start: source.getLocFromIndex(literal.getStart()), end: source.getLocFromIndex(literal.end)},
                messageId: 'script', data: {target},
            });
        };
        const inspectESTree = (node: object): void => inspect(nodes.get(node)!);
        return {
            ImportDeclaration: inspectESTree,
            ExportNamedDeclaration: inspectESTree,
            ExportAllDeclaration: inspectESTree,
            TSExternalModuleReference: inspectESTree,
            TSImportType: inspectESTree,
            ImportExpression: inspectESTree,
            CallExpression: inspectESTree,
            Program(program) {
                // JSDoc types are part of the parser's TS tree, outside ESLint's normal visitor keys.
                if (!source.getAllComments().some(comment => comment.type === 'Block' && comment.value.startsWith('*'))) return;
                const visitDoc = (node: ts.Node): void => {
                    inspect(node);
                    ts.forEachChild(node, visitDoc);
                };
                const visitOwner = (node: ts.Node): void => {
                    for (const doc of (node as {jsDoc?: readonly ts.JSDoc[]}).jsDoc ?? []) visitDoc(doc);
                    ts.forEachChild(node, visitOwner);
                };
                visitOwner(nodes.get(program)!);
            },
        };
    },
};
