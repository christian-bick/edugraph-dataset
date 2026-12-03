import {existsSync, readFileSync, statSync} from 'node:fs';
import {dirname, extname, isAbsolute, relative, resolve} from 'node:path';
import * as ts from 'typescript';
import {AssetLibraryIndex} from './asset-library.ts';
import {radixSortUtf8} from './content-identity.ts';
import type {WorkCounters} from './work-counters.ts';

const MODULE_EXTENSIONS = [
    '', '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.css', '.scss'
] as const;
const INDEX_FILES = MODULE_EXTENSIONS.filter(Boolean).map(extension => `index${extension}`);
const CODE_EXTENSIONS = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
const STYLE_EXTENSIONS = new Set(['.css', '.scss']);

function within(path: string, root: string): boolean {
    const fromRoot = relative(root, path);
    return fromRoot === '' || (!fromRoot.startsWith('..') && !isAbsolute(fromRoot));
}

function existingFile(path: string): string | null {
    return existsSync(path) && statSync(path).isFile() ? path : null;
}

function resolveLocalSpecifier(importer: string, specifier: string): string | null {
    if (!specifier.startsWith('.')) return null;
    const base = resolve(dirname(importer), specifier);
    for (const extension of MODULE_EXTENSIONS) {
        const candidate = existingFile(`${base}${extension}`);
        if (candidate) return candidate;
    }
    for (const file of INDEX_FILES) {
        const candidate = existingFile(resolve(base, file));
        if (candidate) return candidate;
    }
    return null;
}

function parseCodeSource(path: string, content: string): ts.SourceFile {
    return ts.createSourceFile(
        path,
        content,
        ts.ScriptTarget.Latest,
        false,
        path.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS
    );
}

function erasedTypeDeclaration(node: ts.Node): boolean {
    return (ts.isImportDeclaration(node) && node.importClause?.isTypeOnly === true)
        || (ts.isExportDeclaration(node) && node.isTypeOnly)
        || (ts.isImportEqualsDeclaration(node) && node.isTypeOnly);
}

function inertStatement(statement: ts.Statement, ambient = false): boolean {
    if (ts.isInterfaceDeclaration(statement) || ts.isTypeAliasDeclaration(statement)
        || ts.isEmptyStatement(statement) || erasedTypeDeclaration(statement)) return true;
    const declared = ambient || (ts.canHaveModifiers(statement)
        && ts.getModifiers(statement)?.some(modifier => modifier.kind === ts.SyntaxKind.DeclareKeyword));
    if (!declared) return false;
    if (ts.isModuleDeclaration(statement)) {
        // Only proven ambient declarations are erased. Ordinary namespaces and
        // value-bearing or unfamiliar augmentations remain dependencies.
        return !!statement.body && ts.isModuleBlock(statement.body)
            && statement.body.statements.every(child => inertStatement(child, true));
    }
    if (ts.isVariableStatement(statement)) {
        return statement.declarationList.declarations.every(declaration => !declaration.initializer);
    }
    if (ts.isFunctionDeclaration(statement)) return !statement.body;
    if (ts.isClassDeclaration(statement)) {
        return !ts.getDecorators(statement)?.length && statement.members.every(member =>
            (ts.isPropertyDeclaration(member) && !member.initializer && !ts.isComputedPropertyName(member.name))
            || ((ts.isMethodDeclaration(member) || ts.isConstructorDeclaration(member)
                || ts.isGetAccessorDeclaration(member) || ts.isSetAccessorDeclaration(member)) && !member.body));
    }
    return false;
}

function runtimeInertSource(source: ts.SourceFile): boolean {
    if (!['.ts', '.tsx'].includes(extname(source.fileName).toLowerCase())) return false;
    const diagnostics = (source as ts.SourceFile & {parseDiagnostics?: readonly ts.Diagnostic[]}).parseDiagnostics;
    return !diagnostics?.length && source.statements.every(statement => inertStatement(statement));
}

/**
 * Proves that a TypeScript source contributes no runtime behavior. Inline-only
 * type imports/exports stay conservative: compiler options can retain their
 * empty runtime import/export and evaluate the target module.
 */
export function isRuntimeInertTypeSource(content: string, fileName = 'source.ts'): boolean {
    return runtimeInertSource(parseCodeSource(fileName, content));
}

interface SourceSpecifier {
    value: string;
    retainTarget: boolean;
}

function codeSpecifiers(source: ts.SourceFile, excludeTypeOnly: boolean): SourceSpecifier[] {
    const specifiers: SourceSpecifier[] = [];
    const visit = (node: ts.Node): void => {
        if (excludeTypeOnly && erasedTypeDeclaration(node)) return;
        if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node))
            && node.moduleSpecifier
            && ts.isStringLiteralLike(node.moduleSpecifier)) {
            const clause = ts.isImportDeclaration(node) ? node.importClause : undefined;
            const bindings = clause?.namedBindings;
            const emptyOrInlineTypes = !clause?.name && bindings && ts.isNamedImports(bindings)
                && bindings.elements.every(element => element.isTypeOnly);
            specifiers.push({
                value: node.moduleSpecifier.text,
                retainTarget: ts.isExportDeclaration(node) || !clause || !!emptyOrInlineTypes
                    || (!!bindings && ts.isNamespaceImport(bindings))
            });
        } else if (ts.isImportEqualsDeclaration(node)
            && ts.isExternalModuleReference(node.moduleReference)
            && node.moduleReference.expression
            && ts.isStringLiteralLike(node.moduleReference.expression)) {
            specifiers.push({value: node.moduleReference.expression.text, retainTarget: true});
        } else if (ts.isCallExpression(node)
            && node.arguments.length === 1
            && ts.isStringLiteralLike(node.arguments[0])
            && (node.expression.kind === ts.SyntaxKind.ImportKeyword
                || (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) {
            specifiers.push({value: node.arguments[0].text, retainTarget: true});
        }
        ts.forEachChild(node, visit);
    };
    visit(source);
    return specifiers;
}

interface SourceDependencies {
    paths: readonly {path: string; retainTarget: boolean}[];
    runtimeInert: boolean;
}

function styleSpecifiers(content: string): string[] {
    const specifiers: string[] = [];
    for (const match of content.matchAll(/@(?:import|use)\s+(?:url\()?\s*['"]([^'"]+)['"]/g)) {
        specifiers.push(match[1]);
    }
    for (const match of content.matchAll(/url\(\s*['"]?([^)'"\s]+)['"]?\s*\)/g)) {
        specifiers.push(match[1]);
    }
    return specifiers;
}

/**
 * Resolves the authored local dependency closure of generator/view entry files.
 * Build, matching, validation, and cache machinery are not roots. External
 * packages are deliberately outside this index and require an explicit graph
 * rebuild when their behavior changes.
 */
export class ModelSourceIndex {
    private readonly projectRoot: string;
    private readonly assetLibrary: AssetLibraryIndex;
    private readonly includeAssets: boolean;
    private readonly excludeTypeOnly: boolean;
    private readonly counters?: WorkCounters;
    private readonly direct = new Map<string, SourceDependencies>();
    private readonly closure = new Map<string, readonly string[]>();
    private readonly excludedTypeSources = new Set<string>();

    constructor(projectRoot: string, options: {
        includeAssets?: boolean;
        excludeTypeOnly?: boolean;
        counters?: WorkCounters;
    } = {}) {
        this.projectRoot = resolve(projectRoot);
        this.assetLibrary = new AssetLibraryIndex(this.projectRoot);
        this.includeAssets = options.includeAssets ?? true;
        this.excludeTypeOnly = options.excludeTypeOnly ?? false;
        this.counters = options.counters;
    }

    /** Existing inert targets omitted by this index, accumulated across all roots. */
    get excludedTypeSourcePaths(): readonly string[] {
        return radixSortUtf8([...this.excludedTypeSources]);
    }

    private dependenciesOf(rawPath: string): SourceDependencies {
        const path = resolve(rawPath);
        const cached = this.direct.get(path);
        if (cached) return cached;
        if (!within(path, this.projectRoot) || !existingFile(path)) {
            const empty = {paths: [], runtimeInert: false};
            this.direct.set(path, empty);
            return empty;
        }
        const content = readFileSync(path, 'utf-8');
        this.counters?.add('model_source.files_read');
        this.counters?.add('model_source.bytes_read', Buffer.byteLength(content));
        const extension = extname(path);
        const source = CODE_EXTENSIONS.has(extension) ? parseCodeSource(path, content) : undefined;
        const specifiers = source
            ? codeSpecifiers(source, this.excludeTypeOnly)
            : STYLE_EXTENSIONS.has(extension)
                ? styleSpecifiers(content).map(value => ({value, retainTarget: true}))
                : [];
        const localDependencies = specifiers
            .flatMap(specifier => {
                const dependency = resolveLocalSpecifier(path, specifier.value);
                return dependency ? [{path: dependency, retainTarget: specifier.retainTarget}] : [];
            });
        const dependencies = [
            ...localDependencies,
            ...(this.includeAssets ? this.assetLibrary.filesUsedBy(content)
                .map(path => ({path, retainTarget: true})) : [])
        ].filter(dependency => within(dependency.path, this.projectRoot)
            && !dependency.path.includes(`${resolve(this.projectRoot, 'node_modules')}`));
        const byPath = new Map<string, boolean>();
        for (const dependency of dependencies) {
            byPath.set(dependency.path, dependency.retainTarget || byPath.get(dependency.path) === true);
        }
        const normalized = {
            paths: radixSortUtf8([...byPath.keys()]).map(path => ({path, retainTarget: byPath.get(path)!})),
            runtimeInert: this.excludeTypeOnly && !!source && runtimeInertSource(source)
        };
        this.direct.set(path, normalized);
        return normalized;
    }

    dependencies(entryPaths: readonly string[]): string[] {
        const result = new Set<string>();
        for (const rawEntry of entryPaths) {
            const entry = resolve(rawEntry);
            const cached = this.closure.get(entry);
            if (cached) {
                for (const path of cached) result.add(path);
                continue;
            }
            const visited = new Set<string>();
            const included = new Set<string>();
            const queue = [{path: entry, retainTarget: true}];
            let cursor = 0;
            while (cursor < queue.length) {
                const {path, retainTarget} = queue[cursor++];
                if (included.has(path) || (visited.has(path) && !retainTarget)
                    || !within(path, this.projectRoot) || !existingFile(path)) continue;
                visited.add(path);
                const dependencies = this.dependenciesOf(path);
                if (!retainTarget && dependencies.runtimeInert) {
                    this.excludedTypeSources.add(path.replaceAll('\\', '/'));
                    continue;
                }
                included.add(path);
                for (const dependency of dependencies.paths) {
                    if (!visited.has(dependency.path) || dependency.retainTarget) queue.push(dependency);
                }
            }
            const paths = radixSortUtf8([...included]);
            this.closure.set(entry, paths);
            for (const path of paths) result.add(path);
        }
        return radixSortUtf8([...result]);
    }

}
