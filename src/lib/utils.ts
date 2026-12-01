import { ConfigSchema, ConfigFromSchema, ResolvedConfig } from '../types/schema.ts';
import { capabilitySatisfies } from './ontology.ts';
import { random } from './random.ts';
import { ProblemGenerator, ResolvedProblemStub } from '../types/ml-engine.ts';
import type {ModuleSpec, AnyModuleSpec} from '../types/module-spec.ts';
import {resolveInferredLabels} from './inferred-labels.ts';
import {normalizeSchemaChoices, resolveSchemaChoices, validateSchemaChoiceContracts} from './schema-choices.ts';
import {chooseWeightedIndex} from './weighted-choice.ts';
import {schemaResolutionKey} from './schema-resolution-key.ts';
export {extractSchemaLabels} from '../types/schema.ts';
export {schemaResolutionKey} from './schema-resolution-key.ts';

export type SchemaResolutionContractIssue = {
    field: string;
    kind:
        | 'empty-supported-labels'
        | 'unmarked-function-only-resolver';
};

export type SchemaFallbackContractIssue = {
    field: string;
    label: string;
    reason: 'unresolved' | 'resolver-error' | 'undeclared-label';
};

export type SchemaCoResolutionGroup = {
    field: string;
    labels: string[];
    resolvedValue: unknown;
};

export type SchemaLabelResolutionIssue = {
    field: string;
    supportedLabels: string[];
};

const isResolverTuple = (schemaValue: unknown): schemaValue is readonly [
    readonly string[],
    (labels: string[], supported?: readonly string[]) => unknown,
    ...unknown[]
] => Array.isArray(schemaValue)
    && schemaValue.length >= 2
    && typeof schemaValue[1] === 'function';

const fallbackLabelSets = (schemaValue: readonly unknown[], supportedLabels: readonly string[]) =>
    schemaValue.length >= 3
        ? schemaValue[2] as readonly (readonly string[])[]
        : supportedLabels.map(label => [label] as const);

/**
 * Finds unresolved conjunction candidates: multiple non-ancestor labels which
 * independently select the same configuration value without an explicit
 * fallback-label contract declaring whether they are co-capabilities.
 */
export function findSchemaCoResolutionGroups(schema: ConfigSchema): SchemaCoResolutionGroup[] {
    const groups: SchemaCoResolutionGroup[] = [];
    for (const [field, schemaValue] of Object.entries(schema)) {
        if (!isResolverTuple(schemaValue) || schemaValue.length >= 3) continue;
        const supportedLabels = schemaValue[0] as readonly string[];
        const resolver = schemaValue[1];
        let defaultValue: unknown;
        try {
            defaultValue = resolver([], supportedLabels);
        } catch {
            defaultValue = undefined;
        }
        const defaultKey = defaultValue === undefined || defaultValue === null
            ? null
            : schemaResolutionKey(defaultValue);
        const byValue = new Map<string, {labels: string[]; resolvedValue: unknown}>();
        for (const label of supportedLabels) {
            let resolvedValue: unknown;
            try {
                resolvedValue = resolver([label], supportedLabels);
            } catch {
                continue;
            }
            if (resolvedValue === undefined || resolvedValue === null) continue;
            const key = schemaResolutionKey(resolvedValue);
            const group = byValue.get(key);
            if (group) group.labels.push(label);
            else byValue.set(key, {labels: [label], resolvedValue});
        }
        for (const [key, group] of byValue) {
            if (key === defaultKey) continue;
            const mostSpecificLabels = group.labels.filter(label => !group.labels.some(other =>
                other !== label && capabilitySatisfies(other, label)
            ));
            if (mostSpecificLabels.length < 2) continue;
            groups.push({
                field,
                labels: mostSpecificLabels,
                resolvedValue: group.resolvedValue
            });
        }
    }
    return groups;
}

/**
 * Finds multi-label fields whose selection semantics are not explicit. Requiring
 * an exact, predicate, aggregate, or compositional resolver prevents custom
 * declaration-order selection without pairwise probing.
 */
export function findSchemaLabelResolutionIssues(
    schema: ConfigSchema
): SchemaLabelResolutionIssue[] {
    const issues: SchemaLabelResolutionIssue[] = [];
    for (const [field, schemaValue] of Object.entries(schema)) {
        if (!isResolverTuple(schemaValue)) continue;
        const supportedLabels = schemaValue[0] as readonly string[];
        const resolver = schemaValue[1];
        if (supportedLabels.length > 1 && resolver.labelResolution === undefined) {
            issues.push({field, supportedLabels: [...supportedLabels]});
        }
    }
    return issues;
}

/**
 * Finds schema choices whose ontological meaning cannot be reconstructed.
 * Label-backed fields need at least one supported capability; function-only
 * fields must explicitly certify that they are ontology-neutral.
 */
export function findSchemaResolutionContractIssues(schema: ConfigSchema): SchemaResolutionContractIssue[] {
    const issues: SchemaResolutionContractIssue[] = [];
    for (const [field, schemaValue] of Object.entries(schema)) {
        if (typeof schemaValue === 'function') {
            if (schemaValue.ontologyNeutral !== true) {
                issues.push({field, kind: 'unmarked-function-only-resolver'});
            }
            continue;
        }

        const isTuple = isResolverTuple(schemaValue);
        const supportedLabels = isTuple ? schemaValue[0] : schemaValue;
        if (supportedLabels.length === 0) {
            issues.push({field, kind: 'empty-supported-labels'});
            continue;
        }
    }
    return issues;
}

/** Proves that every label which may be selected as a tuple fallback resolves to a value. */
export function findSchemaFallbackContractIssues(schema: ConfigSchema): SchemaFallbackContractIssue[] {
    const issues: SchemaFallbackContractIssue[] = [];
    for (const [field, schemaValue] of Object.entries(schema)) {
        const isTuple = isResolverTuple(schemaValue);
        if (!isTuple) continue;

        const supportedLabels = schemaValue[0] as readonly string[];
        const resolver = schemaValue[1];
        for (const labelSet of fallbackLabelSets(schemaValue, supportedLabels)) {
            const undeclared = labelSet.find(label => !supportedLabels.includes(label));
            if (undeclared) {
                issues.push({field, label: undeclared, reason: 'undeclared-label'});
                continue;
            }
            const label = labelSet.join(' + ');
            try {
                const value = resolver([...labelSet], supportedLabels);
                if (value === undefined || value === null) {
                    issues.push({field, label, reason: 'unresolved'});
                }
            } catch {
                issues.push({field, label, reason: 'resolver-error'});
            }
        }
    }
    return issues;
}

function assertSchemaResolutionContract(schema: ConfigSchema): void {
    const issue = findSchemaResolutionContractIssues(schema)[0];
    if (!issue) return;
    if (issue.kind === 'empty-supported-labels') {
        throw new Error(`Schema field "${issue.field}" has no supported capability labels.`);
    }
    throw new Error(
        `Schema field "${issue.field}" uses a function-only resolver that is not marked ontologyNeutral().`
    );
}


export function extractConfig<T extends ConfigSchema>(
    schema: T,
    competencyLabels: string[],
    inference?: {spec?: ModuleSpec<T>; owner: 'generator' | 'view'}
): ResolvedConfig<ConfigFromSchema<T>> {
    assertSchemaResolutionContract(schema);
    const config: any = {};
    const resolvedLabels = new Set<string>();

    for (const key in schema) {
        const schemaValue = schema[key];
        
        if (typeof schemaValue === 'function') {
            config[key] = schemaValue();
            continue;
        }

        const isTuple = isResolverTuple(schemaValue);
        const supportedLabels: string[] = isTuple ? (schemaValue[0] as string[]) : (schemaValue as string[]);

        if (isTuple) {
            const resolver = schemaValue[1];
            const contract = resolver.labelChoices;
            if (contract?.kind === 'alternatives' && contract.weights !== undefined) {
                const fieldSchema = {[key]: schemaValue};
                validateSchemaChoiceContracts(fieldSchema);
                const contextLabels = contract.resolvedContext ? [...new Set([...competencyLabels,
                    ...Array.from(resolvedLabels).filter(label => !supportedLabels.includes(label)
                        && contract.contextLabels!.some(boundary => capabilitySatisfies(label, boundary)))])] : competencyLabels;
                const choices = normalizeSchemaChoices(fieldSchema, competencyLabels, inference?.owner ?? 'generator')[0].alternatives;
                if (!choices.length) throw new Error(`Schema field "${key}" cannot complete the requested label combination.`);
                const priority = Math.max(...choices.map(choice => choice.priority ?? 0));
                const retained = choices.filter(choice => (choice.priority ?? 0) === priority);
                const chosen = retained[chooseWeightedIndex(retained.map(choice => choice.weight!), random)];
                const resolved = resolveSchemaChoices(fieldSchema, competencyLabels, {[key]: chosen.labels}, contextLabels);
                config[key] = resolved.config[key];
                resolved.resolvedLabels.forEach(label => resolvedLabels.add(label));
                continue;
            }
            if (contract?.resolvedContext !== undefined) validateSchemaChoiceContracts({[key]: schemaValue});
            const resolverLabels = contract?.resolvedContext === true ? [...new Set([
                ...competencyLabels,
                ...Array.from(resolvedLabels).filter(label => !supportedLabels.includes(label)
                    && contract.contextLabels!.some(boundary => capabilitySatisfies(label, boundary)))
            ])] : competencyLabels;
            const matchingSupportedLabels = supportedLabels.filter(label =>
                competencyLabels.includes(label)
            );
            let resolved = resolver(resolverLabels, supportedLabels);
            const hasExplicitFallback = schemaValue.length >= 3;
            if (hasExplicitFallback) {
                const relevantLabels = competencyLabels.filter(label =>
                    supportedLabels.includes(label)
                );
                const compatibleCandidates = fallbackLabelSets(schemaValue, supportedLabels).filter(labelSet =>
                    relevantLabels.every(targetLabel => labelSet.some(label =>
                        capabilitySatisfies(label, targetLabel)
                    ))
                );
                const resolvedCandidates = compatibleCandidates.flatMap(labelSet => {
                    const candidateValue = resolver(
                        [...new Set([...resolverLabels, ...labelSet])],
                        supportedLabels
                    );
                    if (candidateValue === undefined || candidateValue === null) return [];
                    if (resolved !== undefined && resolved !== null
                        && schemaResolutionKey(candidateValue) !== schemaResolutionKey(resolved)) return [];
                    return [{labelSet, candidateValue}];
                });
                const compatibilityScore = (labelSet: readonly string[]) => labelSet.reduce(
                    (score, label) => score + competencyLabels.reduce((labelScore, targetLabel) => {
                        if (label === targetLabel) return labelScore + 1;
                        return capabilitySatisfies(label, targetLabel)
                            ? labelScore + 2
                            : labelScore;
                    }, 0),
                    0
                );
                if (resolvedCandidates.length > 0) {
                    const bestScore = Math.max(...resolvedCandidates.map(candidate =>
                        compatibilityScore(candidate.labelSet)));
                    const candidates = resolvedCandidates.filter(candidate =>
                        compatibilityScore(candidate.labelSet) === bestScore
                    );
                    const selected = candidates.length === 1
                        ? candidates[0]
                        : candidates[Math.floor(random() * candidates.length)];
                    resolved = selected.candidateValue;
                    for (const label of selected.labelSet) resolvedLabels.add(label);
                } else if (resolved === undefined || resolved === null) {
                    throw new Error(`Schema field "${key}" cannot complete the requested label combination.`);
                } else {
                    for (const label of matchingSupportedLabels) resolvedLabels.add(label);
                }
            } else if (resolved === undefined || resolved === null) {
                const selectedLabels = fallbackLabelSets(schemaValue, supportedLabels)[
                    Math.floor(random() * supportedLabels.length)
                ];
                resolved = resolver([...new Set([...resolverLabels, ...selectedLabels])], supportedLabels);
                if (resolved === undefined || resolved === null) {
                    throw new Error(`Schema field "${key}" fallback did not resolve a configuration value.`);
                }
                for (const label of selectedLabels) resolvedLabels.add(label);
            } else {
                for (const label of matchingSupportedLabels) resolvedLabels.add(label);
            }
            config[key] = resolved;
        } else {
            const matchingSupportedLabels = supportedLabels.filter(s => 
                competencyLabels.some(label => capabilitySatisfies(s, label)
                    || capabilitySatisfies(label, s))
            );
            
            if (matchingSupportedLabels.length === 0) {
                const fallbackLabel = supportedLabels[Math.floor(random() * supportedLabels.length)];
                config[key] = fallbackLabel;
                resolvedLabels.add(fallbackLabel);
            } else {
                const pickedLabel = matchingSupportedLabels[Math.floor(random() * matchingSupportedLabels.length)];
                config[key] = pickedLabel;
                
                resolvedLabels.add(pickedLabel);
            }
        }
    }

    return {config, resolvedLabels: inference
        ? resolveInferredLabels({schema, config, labels: Array.from(resolvedLabels), ...inference})
        : Array.from(resolvedLabels)};
}

export function generateWithLabels<TData = any, TConfig = any>(
    generator: ProblemGenerator<TData, TConfig>,
    labels: string[],
    spec: AnyModuleSpec | undefined = generator.spec
): ResolvedProblemStub<TData> | null {
    if (!generator.schema) {
        throw new Error('Generator is missing a schema!');
    }
    const { config, resolvedLabels } = extractConfig(generator.schema, labels, {spec, owner: 'generator'});
    const problem = generator.generate(config as TConfig);
    return problem ? {...problem, labels: Array.from(new Set(resolvedLabels))} : null;
}

export function shortenLabel(label: string): string {
    const prefix = 'http://edugraph.io/edu/';
    return label.startsWith(prefix) ? label.slice(prefix.length) : label;
}

export function formatLabelsKey(labels: string[]): string {
    return labels.map(shortenLabel).sort().join('|');
}

/**
 * Canonical, collision-free key for a label set: labels are deduplicated,
 * sorted and JSON-encoded. JSON encoding (rather than joining on a delimiter
 * character) guarantees that two different label sets can never map to the
 * same key, regardless of the characters a label contains.
 */
export function labelSetKey(labels: string[]): string {
    return JSON.stringify(Array.from(new Set(labels)).sort());
}

function fnv1aHex(str: string): string {
    let hash = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
        hash ^= str.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return (hash >>> 0).toString(16).padStart(8, '0');
}

/**
 * Stable 8-hex-char content hash of a label set (FNV-1a over `labelSetKey`).
 * Used by `toTargets` as the permutation suffix in target ids, so a
 * permutation's id — and with it its sample seeds and cached images —
 * depends only on its own label set, never on its position in the builder.
 */
export function labelSetHash(labels: string[]): string {
    return fnv1aHex(labelSetKey(labels));
}

