import {execFileSync} from 'node:child_process';
import {readFileSync, realpathSync, statSync} from 'node:fs';
import {dirname, isAbsolute, relative, resolve} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import ts from 'typescript';

export interface ScriptImportIssue {
    file: string;
    line: number;
    column: number;
    target: string;
}

/** Source suffixes apply equally to tests, declarations, root configs and application code. */
export function isScriptImportSource(file: string): boolean {
    return /\.(?:[cm]?[jt]s|[jt]sx)$/i.test(file);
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
        // A URL constructed relative to the importing module also has a static destination.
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

const slash = (path: string) => path.replaceAll('\\', '/');
const caseKey = (path: string) => ts.sys.useCaseSensitiveFileNames ? path : path.toLowerCase();

export function isScriptDirectoryFile(file: string): boolean {
    const path = caseKey(slash(file).replace(/^\.\//, ''));
    return path.startsWith('src/scripts/') || path.startsWith('scripts/');
}

/** Resolve the project's literal module paths with TypeScript's bundler rules and Vite's src root. */
function scriptResolver(root: string, inventory: readonly string[]) {
    const config = ts.readConfigFile(resolve(root, 'tsconfig.json'), ts.sys.readFile).config;
    // Resolution uses inherited compiler options, without enumerating the tsconfig's source set.
    const parsed = ts.parseJsonConfigFileContent(config ?? {}, {...ts.sys, readDirectory: () => []}, root);
    const options = {moduleResolution: ts.ModuleResolutionKind.Bundler, allowJs: true, resolveJsonModule: true,
        ...parsed.options};
    const cache = ts.createModuleResolutionCache(root, caseKey, options);
    const sourceFiles = new Map(inventory.filter(isScriptImportSource).map(file => [caseKey(resolve(root, file)), file]));
    const destinations = new Map<string, string | undefined>();
    return (literal: ts.StringLiteralLike, importer: string): string | undefined => {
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
        const local = isAbsolute(value) || value.startsWith('.');
        const key = local ? resolve(dirname(importer), value) : dirname(importer) + '\0' + value;
        if (destinations.has(key)) return destinations.get(key);
        // Most repository edges explicitly name an authored .ts/.tsx file. The Git inventory
        // resolves that common case without probing node_modules or walking parent directories.
        const explicit = local && /\.(?:[cm]?ts|tsx)$/i.test(value) && sourceFiles.get(caseKey(key));
        const found = explicit ? resolve(root, explicit)
            : ts.resolveModuleName(value, importer, options, ts.sys, cache).resolvedModule?.resolvedFileName;
        // Explicit Vite asset imports (e.g. ?raw on a shell launcher) can target non-TS files.
        const file = found ?? (local ? key : undefined);
        let result: string | undefined;
        if (file && ts.sys.fileExists(file)) {
            const canonical = slash(relative(root, realpathSync.native(file)));
            const requested = slash(relative(root, file));
            if (isScriptDirectoryFile(canonical)) result = canonical;
            else if (isScriptDirectoryFile(requested)) result = requested;
        }
        destinations.set(key, result);
        return result;
    };
}

/** Check authored JS/TS, including untracked files. Git supplies the same ignored-file boundary as the delta gate. */
export function findScriptImports(projectRoot: string, files?: readonly string[]): ScriptImportIssue[] {
    const root = resolve(projectRoot);
    const selected = files && new Set(files.map(file => caseKey(slash(relative(root, resolve(root, slash(file)))))));
    const inventory = execFileSync('git', ['-c', 'core.fsmonitor=false', 'ls-files', '--cached', '--others', '--exclude-standard', '-z'], {
        cwd: root, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024,
    }).split('\0');
    const resolveTarget = scriptResolver(root, inventory);
    const issues: ScriptImportIssue[] = [];
    for (const file of [...new Set(inventory)].filter(isScriptImportSource).sort()) {
        if (selected && !selected.has(caseKey(file))) continue;
        const path = resolve(root, file);
        if (!statSync(path, {throwIfNoEntry: false})?.isFile()) continue;
        const source = ts.createSourceFile(path, readFileSync(path, 'utf8'), ts.ScriptTarget.Latest, true);
        const visit = (node: ts.Node): void => {
            const literal = importLiteral(node);
            if (literal) {
                const target = resolveTarget(literal, path);
                if (target) {
                    const {line, character} = source.getLineAndCharacterOfPosition(literal.getStart(source));
                    issues.push({file, line: line + 1, column: character + 1, target});
                }
            }
            // JSDoc type imports are attached to their declaration outside the regular child list.
            for (const doc of (node as ts.HasJSDoc & {jsDoc?: readonly ts.JSDoc[]}).jsDoc ?? []) visit(doc);
            ts.forEachChild(node, visit);
        };
        visit(source);
    }
    return issues;
}

export function checkScriptImports(projectRoot: string, files?: readonly string[],
    output: Pick<Console, 'error' | 'log'> = console): boolean {
    const issues = findScriptImports(projectRoot, files);
    for (const {file, line, column, target} of issues) {
        output.error(`${file}:${line}:${column} imports script ${target}. Invoke the command or move the shared operation to src/lib/.`);
    }
    if (!issues.length) output.log('Script import boundaries passed.');
    return issues.length === 0;
}
