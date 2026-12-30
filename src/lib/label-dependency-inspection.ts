import {capabilitySatisfies} from './ontology.ts';
import {digestIdentity} from './content-identity.ts';
import {resolveOntologyProvenance} from './coverage-identity.ts';
import type {SampleSplit} from './generation.ts';
import {buildCompatibleModulePairIndex, matchTargets} from './matching.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog} from './model-catalog.ts';
import {loadMatchingTargets} from './spec-validator.ts';
import {createLabelDependencyEvaluator} from './label-dependencies.ts';
import {Area} from 'edugraph-ts/generated';
import {summarizeLabelDependencyCoverage} from './label-dependency-coverage.ts';
import {inspectDependencySelections} from './label-dependency-annotation-resolution.ts';
import {buildLabelDependencyAudit, evaluateDependencyAuditSubjects, dependencyAuditResolvedAreas, dependencyAuditRowIssues, MAX_DEPENDENCY_AUDIT_SELECTIONS,
    type AnnotationRow, type DependencyAuditCoverage, type DependencyAuditSubject, type DependencyEvaluations} from './label-dependency-audit.ts';

const errorMessage = (error: unknown) => error instanceof Error ? error.message : String(error);

export interface AnnotationSnapshot {
    generationId: string;
    rows(split: SampleSplit): readonly AnnotationRow[];
    /** A shared owner can differ from this consumer. The binding is verified before inspection. */
    shared: {subjects: WeakMap<AnnotationRow, DependencyAuditSubject>; evaluations: DependencyEvaluations};
}

interface InspectionInput {
    projectRoot: string;
    spec: string;
    maxSelections?: number;
    snapshot: AnnotationSnapshot;
}

/** Collect stored annotations and admitted assignments without executing generators. */
async function collectDependencySubjects(input: InspectionInput,
    inScope: (pair: {generatorId: string; viewId: string}) => boolean = () => true) {
    const {snapshot, spec, maxSelections: limit} = input;
    if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1 || limit > MAX_DEPENDENCY_AUDIT_SELECTIONS)) {
        throw new Error(`Selection limit must be an integer between 1 and ${MAX_DEPENDENCY_AUDIT_SELECTIONS}.`);
    }
    const [targets, generators, views] = await Promise.all([
        loadMatchingTargets(spec), loadGeneratorModelCatalog(), loadViewModelCatalog()
    ]);
    const pairIndex = buildCompatibleModulePairIndex(generators, views);
    const tuples = matchTargets(targets, generators, views, {pairIndex}).tuples.filter(inScope);
    const generatorsById = new Map(generators.map(model => [model.generatorId, model]));
    const viewsById = new Map(views.map(model => [model.viewId, model]));
    const subjects: DependencyAuditSubject[] = [];
    const coverage: DependencyAuditCoverage[] = [];
    for (const tuple of tuples) {
        const ref = {targetId: tuple.target.id, generatorId: tuple.generatorId, viewId: tuple.viewId};
        try {
            const inspected = inspectDependencySelections(tuple, generatorsById.get(ref.generatorId), viewsById.get(ref.viewId), limit);
            subjects.push(...inspected.subjects);
            coverage.push(inspected.coverage);
        } catch (error) {
            coverage.push({...ref, status: 'invalid_plan', total: 'unknown', checked: 0, reason: errorMessage(error)});
        }
    }

    const {shared} = snapshot;
    const samples = (['train', 'val'] as const).flatMap(split => snapshot.rows(split).map(row => ({row, split})));
    for (const {row, split} of samples) {
        if (!inScope({generatorId: row.generator, viewId: row.view})) continue;
        const previous = shared.subjects.get(row);
        if (previous) {
            subjects.push(previous);
            continue;
        }
        const labels = Array.isArray(row.labels) && row.labels.every(label => typeof label === 'string')
            ? (row.labels as string[]).map(label => label.includes('://') ? label : `http://edugraph.io/edu/${label}`) : [];
        const issues = [...dependencyAuditRowIssues(row, split),
            ...(labels.length ? [] : ['Stored row has no valid annotation label list.'])];
        const resolved = dependencyAuditResolvedAreas(row);
        issues.push(...resolved.issues);
        for (const area of resolved.areas) {
            if (!labels.some(label => capabilitySatisfies(label, area))) {
                issues.push(`Stored annotations omit a resolved Area: ${area}.`);
            }
        }
        const resolvedAreas = [...new Set([...resolved.areas, ...labels.filter(label => Object.values(Area).includes(label as Area))])].sort();
        const subject: DependencyAuditSubject = {kind: 'sample', id: `sample:${split}:${row.sample_key}`, targetId: String(row.target_id ?? ''),
            generatorId: row.generator, viewId: row.view, labels, resolvedAreas,
            planHash: row.generation_plan_hash as string | undefined,
            split, mode: String(row.mode ?? ''), fileName: row.file_name,
            targetAssociations: row.target_associations ?? [], issues};
        shared.subjects.set(row, subject);
        subjects.push(subject);
    }
    const dataset = {status: 'available' as const, generationId: snapshot.generationId};
    return {dataset, subjects, selectionCoverage: coverage};
}

/** The offline audit retains the complete per-subject evidence and grouped findings. */
export async function inspectLabelDependencies(input: InspectionInput) {
    const collected = await collectDependencySubjects(input);
    const evaluator = createLabelDependencyEvaluator();
    const ontology = resolveOntologyProvenance(input.projectRoot);
    const policyHash = digestIdentity({evaluator: evaluator.policyHash, ontology});
    return buildLabelDependencyAudit({...collected, spec: input.spec, policyHash, ontology, evaluate: evaluator.evaluate,
        evaluations: input.snapshot.shared.evaluations});
}

/** Merge and dataset validation only need enforcement in the selected scope. */
export async function inspectLabelDependencyCoverage(input: InspectionInput,
    inScope?: (pair: {generatorId: string; viewId: string}) => boolean) {
    const {dataset, subjects, selectionCoverage} = await collectDependencySubjects(input, inScope);
    return summarizeLabelDependencyCoverage({dataset, selection_coverage: selectionCoverage,
        subjects: evaluateDependencyAuditSubjects(subjects, createLabelDependencyEvaluator().evaluate, input.snapshot.shared.evaluations)});
}
