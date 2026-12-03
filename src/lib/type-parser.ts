import {existsSync, readFileSync} from 'fs';
import {dirname, resolve} from 'path';
import {fileURLToPath} from 'url';
import {findLeafModules} from './module-resolver.ts';
import {digestIdentity, radixSortUtf8} from './content-identity.ts';
import ts from 'typescript';
import type {WorkCounters} from './work-counters.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PROJECT_ROOT = resolve(__dirname, '..', '..');
export const PROBLEM_TYPES_PATH = 'src/types/problems.ts';

interface ProblemTypeGraph {
    viewToProblemType: Record<string, string>;
    members: Map<string, ReadonlySet<string>>;
    typesByMember: Map<string, string[]>;
    acceptedTypes: Map<string, readonly string[]>;
}

let problemTypeGraph: ProblemTypeGraph | undefined;
/** The exact bytes behind `problemTypeGraph`; `null` when the file was missing at that read. */
let problemTypeSource: {path: string; bytes: Buffer | null} | undefined;
let generatorProblemTypes: Map<string, string | null> | undefined;
const generatorProblemTypeFiles = new Map<string, string | null>();

function referencedProblemType(node: ts.TypeNode): string | null {
    return ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName) && !node.typeArguments
        ? node.typeName.text : null;
}

const parseProblemTypeGraph = (content: string): ProblemTypeGraph => {
    const viewToProblemType: Record<string, string> = {};

    // Named object contracts are boundaries, not structural TypeScript assignability.
    // Expand only explicit aliases and named unions, including nested unions.
    const declarations = new Map<string, readonly string[] | null>();
    const source = ts.createSourceFile('problems.ts', content, ts.ScriptTarget.Latest, false);
    const diagnostics = (source as ts.SourceFile & {parseDiagnostics?: readonly ts.Diagnostic[]}).parseDiagnostics;
    if (diagnostics?.length) {
        throw new Error(`Cannot parse problem types: ${ts.flattenDiagnosticMessageText(diagnostics[0].messageText, '\n')}`);
    }
    for (const statement of source.statements) {
        if (!ts.isTypeAliasDeclaration(statement) && !ts.isInterfaceDeclaration(statement)) continue;
        if (statement.name.text === 'ViewTypeMap') {
            if (ts.isInterfaceDeclaration(statement)) {
                for (const member of statement.members) {
                    if (ts.isPropertySignature(member) && ts.isStringLiteral(member.name) && member.type) {
                        const mappedType = referencedProblemType(member.type);
                        if (mappedType) viewToProblemType[member.name.text] = mappedType;
                    }
                }
            }
            continue;
        }
        const nodes = ts.isTypeAliasDeclaration(statement)
            ? ts.isUnionTypeNode(statement.type) ? [...statement.type.types] : [statement.type]
            : [];
        const references = nodes.map(referencedProblemType);
        declarations.set(statement.name.text,
            references.length > 0 && references.every(reference => reference !== null) ? references : null);
    }
    const members = new Map<string, ReadonlySet<string>>();
    const visiting = new Set<string>();
    const expand = (name: string): ReadonlySet<string> => {
        const cached = members.get(name);
        if (cached) return cached;
        if (!declarations.has(name) || visiting.has(name)) return new Set();
        visiting.add(name);
        const children = declarations.get(name);
        const expanded = children?.map(expand);
        const result = expanded
            ? expanded.some(set => set.size === 0) ? new Set<string>() : new Set(expanded.flatMap(set => [...set]))
            : new Set([name]);
        visiting.delete(name);
        members.set(name, result);
        return result;
    };
    const typesByMember = new Map<string, string[]>();
    for (const name of declarations.keys()) {
        for (const member of expand(name)) {
            const posting = typesByMember.get(member);
            if (posting) posting.push(name);
            else typesByMember.set(member, [name]);
        }
    }
    return {viewToProblemType, members, typesByMember, acceptedTypes: new Map()};
};

function readProblemTypeGraph(path: string, counters?: WorkCounters): ProblemTypeGraph | null {
    if (!existsSync(path)) return null;
    counters?.add('type.problems_file_reads');
    return parseProblemTypeGraph(readFileSync(path, 'utf8'));
}

const loadProblemTypeGraph = (counters?: WorkCounters): ProblemTypeGraph => {
    if (problemTypeGraph) return problemTypeGraph;
    const path = resolve(PROJECT_ROOT, PROBLEM_TYPES_PATH);
    const bytes = existsSync(path) ? readFileSync(path) : null;
    if (bytes) counters?.add('type.problems_file_reads');
    problemTypeGraph = bytes ? parseProblemTypeGraph(bytes.toString('utf8')) : {
        viewToProblemType: {}, members: new Map(), typesByMember: new Map(), acceptedTypes: new Map()
    };
    problemTypeSource = {path, bytes};
    return problemTypeGraph;
};

/**
 * The problem-type bytes this process already parsed for matching, so a run can record the
 * membership it matched against rather than a later read. `undefined` when this process has
 * not read that file; `null` when the file was missing at that read.
 */
export function matchedProblemTypesSource(absolutePath: string): Buffer | null | undefined {
    return problemTypeSource && resolve(absolutePath) === problemTypeSource.path ? problemTypeSource.bytes : undefined;
}

const loadGeneratorProblemTypes = (counters?: WorkCounters): Map<string, string | null> => {
    if (generatorProblemTypes) return generatorProblemTypes;

    counters?.add('type.generator_discoveries');
    const generatorsDir = resolve(PROJECT_ROOT, 'src', 'generators');
    const result = new Map<string, string | null>();

    for (const leaf of findLeafModules(generatorsDir)) {
        const generatorPath = resolve(leaf.absolutePath, 'generator.ts');
        const problemType = getGeneratorProblemTypeFromPath(generatorPath, counters);
        result.set(leaf.id, problemType);
        result.set(leaf.relativePath, problemType);
    }

    generatorProblemTypes = result;
    return result;
};

export function getGeneratorProblemTypeFromPath(
    generatorPath: string,
    counters?: WorkCounters
): string | null {
    if (generatorProblemTypeFiles.has(generatorPath)) {
        return generatorProblemTypeFiles.get(generatorPath) ?? null;
    }

    const problemType = readGeneratorProblemTypeFromPath(generatorPath, counters);
    generatorProblemTypeFiles.set(generatorPath, problemType);
    return problemType;
}

/** Parses one generator declaration without consulting process-local caches. */
export function readGeneratorProblemTypeFromPath(
    generatorPath: string,
    counters?: WorkCounters
): string | null {
    let problemType: string | null = null;
    if (existsSync(generatorPath)) {
        counters?.add('type.generator_file_reads');
        const content = readFileSync(generatorPath, 'utf8');
        problemType = parseGeneratorProblemType(content);
    }
    return problemType;
}

/** The declaration-only payload contract, independent of implementation details. */
export function parseGeneratorProblemType(source: string): string | null {
    const match = source.match(/implements\s+ProblemGenerator<([^>]+)>/);
    return match ? match[1].split(',')[0].trim() : null;
}

export function getViewToProblemTypeMap(counters?: WorkCounters): Record<string, string> {
    return loadProblemTypeGraph(counters).viewToProblemType;
}

/** Hashes the matcher-visible type projection, with a fresh read of the declared source. */
export function getProblemTypeMembershipHashFromPath(absolutePath: string, counters?: WorkCounters): string | null {
    const graph = readProblemTypeGraph(absolutePath, counters);
    return graph ? problemTypeMembershipHash(graph) : null;
}

/** Hashes the matcher-visible type projection of problem-type source text. */
export function getProblemTypeMembershipHash(source: string): string {
    return problemTypeMembershipHash(parseProblemTypeGraph(source));
}

function problemTypeMembershipHash(graph: ProblemTypeGraph): string {
    return digestIdentity({
        views: radixSortUtf8(Object.keys(graph.viewToProblemType))
            .map(view => [view, graph.viewToProblemType[view]]),
        members: radixSortUtf8([...graph.members.keys()])
            .map(type => [type, radixSortUtf8([...graph.members.get(type)!])])
    });
}

export function getGeneratorProblemType(
    generatorId: string,
    counters?: WorkCounters
): string | null {
    return loadGeneratorProblemTypes(counters).get(generatorId) ?? null;
}

/** Returns the concrete generator payload types accepted by a view payload type. */
export function getAcceptedGeneratorProblemTypes(
    viewType: string,
    counters?: WorkCounters
): readonly string[] {
    return acceptedGeneratorProblemTypes(loadProblemTypeGraph(counters), viewType);
}

function acceptedGeneratorProblemTypes(graph: ProblemTypeGraph, viewType: string): readonly string[] {
    const cached = graph.acceptedTypes.get(viewType);
    if (cached) return cached;
    const members = graph.members.get(viewType);
    if (!members?.size) return [];
    const candidates = new Set([...members].flatMap(member => graph.typesByMember.get(member) ?? []));
    const accepted = radixSortUtf8([...candidates].filter(candidate =>
        [...graph.members.get(candidate)!].every(member => members.has(member))));
    graph.acceptedTypes.set(viewType, accepted);
    return accepted;
}

/** A catalog in another source tree uses that tree's payload contracts when available. */
export function getViewProblemTypeMembershipFromPath(problemsPath: string, counters?: WorkCounters) {
    const graph = readProblemTypeGraph(problemsPath, counters);
    if (!graph) return null;
    return {
        viewToProblemType: graph.viewToProblemType,
        acceptedGeneratorProblemTypes: (viewType: string) => acceptedGeneratorProblemTypes(graph, viewType)
    };
}

/**
 * Returns whether a view payload type accepts a generator payload type.
 * Parsed type information is shared for the lifetime of the operation.
 */
export function isProblemTypeCompatible(
    generatorType: string,
    viewType: string,
    counters?: WorkCounters
): boolean {
    counters?.add('type.compatibility_checks');
    return getAcceptedGeneratorProblemTypes(viewType, counters).includes(generatorType);
}

/** Clears process-local parser state for watch-mode invalidation and isolated tests. */
export function clearTypeParserCaches(): void {
    problemTypeGraph = undefined;
    problemTypeSource = undefined;
    generatorProblemTypes = undefined;
    generatorProblemTypeFiles.clear();
}
