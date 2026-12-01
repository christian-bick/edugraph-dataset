import { describe, expect, it } from 'vitest';
import {planCompatibility, sampleGenerationPlan} from './compatibility.ts';
import {normalizeSchemaChoices} from './schema-choices.ts';
import type {GenerationPlan} from '../types/compatibility.ts';
import {
    addRowTargetAssociations,
    claimFingerprint,
    emptyFingerprintIndex,
    exerciseKey,
    groupIntoExercises,
    parseMetadataLines,
    rowTargetAssociations,
    selectUnionExercises,
    toPublishedMetadataRow,
    type MetadataRow,
} from './dataset-merge.ts';

function row(overrides: Partial<MetadataRow> = {}): MetadataRow {
    return {
        file_name: 'img.png',
        sample_key: 'k',
        spec: 'ccss',
        target_id: 'K.CC.B.5-how-many~aaaa',
        generator: 'counting-basic',
        view: 'counting-objects-simple',
        mode: 'question',
        instance: 0,
        content_fingerprint: 'fp-1',
        task_fingerprint: overrides.task_fingerprint ?? overrides.content_fingerprint ?? 'fp-1',
        ...overrides,
    };
}

function associationPlan(targetId: string, labels: string[] = []): GenerationPlan {
    const result = planCompatibility({identity: {targetId, generatorId: 'counting-basic', viewId: 'counting-objects-simple'},
        targetLabels: labels, generatorLabels: [], viewLabels: [],
        fields: normalizeSchemaChoices({kind: ['a', 'b']}, labels, 'generator')});
    if (!result.supported) throw new Error(result.reason);
    return result.plan;
}

describe('planned target associations', () => {
    function retained() {
        const plan = associationPlan('source', ['a']);
        return row({target_id: 'source', labels: ['a'], generation_plan: plan, generation_plan_hash: plan.hash,
            generation_replay: {version: 1, sampleKey: 'source#counting-basic#counting-objects-simple#train#question#inst:0',
                attempt: 1, seed: 1, selection: sampleGenerationPlan(plan, () => 0)}});
    }

    it('records the retained sample selection under every compatible target plan', () => {
        const kept = retained();
        const destination = associationPlan('destination');
        addRowTargetAssociations(kept, [{spec: 'test', target_id: 'destination', generation_plan: destination}]);
        expect(kept.target_associations).toHaveLength(1);
        expect(kept.target_associations![0].generation_plan_hash).toBe(destination.hash);
        expect(kept.target_associations![0].selection?.choices).toEqual(kept.generation_replay!.selection.choices);
        expect(kept.target_associations![0].selection?.planHash).toBe(destination.hash);
        expect(rowTargetAssociations(kept).find(entry => entry.target_id === 'source')?.selection)
            .toEqual(kept.generation_replay!.selection);
        expect(kept.labels).toEqual(['a']);
    });

    it('does not associate an equal task with a target that excludes its realized choice', () => {
        const kept = retained();
        const incompatible = associationPlan('incompatible', ['b']);
        addRowTargetAssociations(kept, [{spec: 'test', target_id: 'incompatible', generation_plan: incompatible}]);
        expect(kept.target_associations).toEqual([]);
        expect(kept.labels).toEqual(['a']);
    });

    it('requires regeneration before mixing planned and legacy association provenance', () => {
        expect(() => addRowTargetAssociations(retained(), [{spec: 'test', target_id: 'legacy'}])).toThrow('regenerate');
        expect(() => addRowTargetAssociations(row(), [{spec: 'test', target_id: 'new',
            generation_plan: associationPlan('new')}])).toThrow('regenerate');
    });

    it('rejects foreign identities and corrupt receipts before claiming target coverage', () => {
        expect(() => addRowTargetAssociations(retained(), [{spec: 'test', target_id: 'wrong',
            generation_plan: associationPlan('different')}])).toThrow('different target identity');
        const kept = retained();
        kept.generation_replay = {...kept.generation_replay!, selection: {...kept.generation_replay!.selection, planHash: 'corrupt'}};
        expect(() => addRowTargetAssociations(kept, [{spec: 'test', target_id: 'new',
            generation_plan: associationPlan('new')}])).toThrow('different generation plan');
    });
});

describe('exerciseKey', () => {
    it('ignores the mode so both modes share one key', () => {
        expect(exerciseKey(row({ mode: 'question' }))).toBe(exerciseKey(row({ mode: 'solution' })));
    });

    it('separates different targets, generators, views and instances', () => {
        const base = exerciseKey(row());
        expect(exerciseKey(row({ target_id: 'other' }))).not.toBe(base);
        expect(exerciseKey(row({ generator: 'other' }))).not.toBe(base);
        expect(exerciseKey(row({ view: 'other' }))).not.toBe(base);
        expect(exerciseKey(row({ instance: 1 }))).not.toBe(base);
    });
});

describe('groupIntoExercises', () => {
    it('groups both modes into one exercise', () => {
        const exercises = groupIntoExercises([
            row({ mode: 'question', content_fingerprint: 'fp-q' }),
            row({ mode: 'solution', content_fingerprint: 'fp-s' }),
        ]);
        expect(exercises).toHaveLength(1);
        expect(exercises[0].rows).toHaveLength(2);
    });

    it('takes both fingerprints from the question row, as generation does', () => {
        const exercises = groupIntoExercises([
            row({ mode: 'solution', content_fingerprint: 'fp-s', task_fingerprint: 'task-s' }),
            row({ mode: 'question', content_fingerprint: 'fp-q', task_fingerprint: 'task-q' }),
        ]);
        expect(exercises[0].contentFingerprint).toBe('fp-q');
        expect(exercises[0].taskFingerprint).toBe('task-q');
    });

    it('preserves first-seen order across exercises', () => {
        const exercises = groupIntoExercises([
            row({ target_id: 'b' }),
            row({ target_id: 'a' }),
        ]);
        expect(exercises.map(e => e.rows[0].target_id)).toEqual(['b', 'a']);
    });
});

describe('selectUnionExercises', () => {
    it('keeps everything when nothing has been seen', () => {
        const exercises = groupIntoExercises([row(), row({ target_id: 'other', content_fingerprint: 'fp-2' })]);
        const { kept, dropped } = selectUnionExercises(exercises, emptyFingerprintIndex());
        expect(kept).toHaveLength(2);
        expect(dropped).toHaveLength(0);
    });

    it('drops a later standard duplicating earlier content in the same view', () => {
        const seen = emptyFingerprintIndex();
        const ccss = groupIntoExercises([row({ spec: 'ccss' })]);
        selectUnionExercises(ccss, seen);

        const nctm = groupIntoExercises([row({ spec: 'nctm', target_id: 'N.1-count~bbbb' })]);
        const { kept, dropped } = selectUnionExercises(nctm, seen);

        expect(kept).toHaveLength(0);
        expect(dropped).toHaveLength(1);
    });

    it('keeps the same mathematical content when the resolved view task differs', () => {
        const seen = emptyFingerprintIndex();
        selectUnionExercises(groupIntoExercises([
            row({ task_fingerprint: 'task-vocabulary' }),
        ]), seen);

        const conceptComposition = groupIntoExercises([
            row({
                spec: 'nctm',
                target_id: 'N.1-composition',
                task_fingerprint: 'task-composition',
            }),
        ]);

        expect(selectUnionExercises(conceptComposition, seen).kept).toHaveLength(1);
    });

    it('keeps identical content rendered by a different view', () => {
        const seen = emptyFingerprintIndex();
        selectUnionExercises(groupIntoExercises([row()]), seen);

        const otherView = groupIntoExercises([row({ view: 'counting-objects-one-to-one' })]);
        expect(selectUnionExercises(otherView, seen).kept).toHaveLength(1);
    });

    it('drops the whole exercise, never a single mode', () => {
        const seen = emptyFingerprintIndex();
        selectUnionExercises(groupIntoExercises([row()]), seen);

        const duplicate = groupIntoExercises([
            row({ spec: 'nctm', target_id: 'N.1', mode: 'question', content_fingerprint: 'fp-1' }),
            row({ spec: 'nctm', target_id: 'N.1', mode: 'solution', content_fingerprint: 'fp-s' }),
        ]);
        const { kept, dropped } = selectUnionExercises(duplicate, seen);
        expect(kept).toHaveLength(0);
        expect(dropped[0].rows).toHaveLength(2);
    });

    it('keeps validation content out of train even when its task configuration differs', () => {
        const trainIndex = emptyFingerprintIndex();
        claimFingerprint(trainIndex, 'counting-objects-simple', 'fp-1');

        const valIndex = emptyFingerprintIndex();
        const val = groupIntoExercises([row({
            spec: 'nctm',
            target_id: 'N.1',
            task_fingerprint: 'different-task',
        })]);
        const { kept, dropped } = selectUnionExercises(val, valIndex, trainIndex);

        expect(kept).toHaveLength(0);
        expect(dropped).toHaveLength(1);
    });

    it('does not claim excluded fingerprints into the seen index', () => {
        const excluded = emptyFingerprintIndex();
        claimFingerprint(excluded, 'counting-objects-simple', 'fp-1');

        const seen = emptyFingerprintIndex();
        selectUnionExercises(groupIntoExercises([row({ target_id: 'x' })]), seen, excluded);
        expect(seen.size).toBe(0);
    });

    it('deduplicates within a single standard too', () => {
        const exercises = groupIntoExercises([
            row({ target_id: 'a' }),
            row({ target_id: 'b' }),
        ]);
        const { kept, dropped } = selectUnionExercises(exercises, emptyFingerprintIndex());
        expect(kept).toHaveLength(1);
        expect(dropped).toHaveLength(1);
    });
});

describe('parseMetadataLines', () => {
    it('parses rows and ignores blank lines', () => {
        const rows = parseMetadataLines(`${JSON.stringify(row())}\n\n${JSON.stringify(row({ target_id: 'b' }))}\n`);
        expect(rows).toHaveLength(2);
        expect(rows[1].target_id).toBe('b');
    });

    it('returns nothing for empty content', () => {
        expect(parseMetadataLines('')).toEqual([]);
    });
});

describe('target associations', () => {
    it('keeps the primary target and deduplicates added associations', () => {
        const metadata = row({target_associations: [{spec: 'nctm', target_id: 'N.1'}]});
        addRowTargetAssociations(metadata, [
            {spec: 'nctm', target_id: 'N.1'},
            {spec: 'ccss', target_id: metadata.target_id},
            {spec: 'state', target_id: 'M.1'},
        ]);

        expect(rowTargetAssociations(metadata)).toEqual([
            {spec: 'ccss', target_id: metadata.target_id},
            {spec: 'nctm', target_id: 'N.1'},
            {spec: 'state', target_id: 'M.1'},
        ]);
    });
});

describe('toPublishedMetadataRow', () => {
    it('keeps only the public training fields and derives the solution flag', () => {
        expect(toPublishedMetadataRow(row({
            resolved_areas: ['http://edugraph.io/edu/NumberNotation'],
            mode: 'solution',
            labels: ['Addition', 'ArabicNumerals'],
            parameters: { answer: 4 },
        }))).toEqual({
            file_name: 'img.png',
            labels: ['Addition', 'ArabicNumerals'],
            solution: true,
        });
    });

    it.each([
        ['FractionNumbers', 'ProperFractions'],
        ['ProperFractions', 'ProperFractions'],
        ['ThreeOperands', 'Addition'],
        ['http://edugraph.io/edu/FractionNumbers', 'http://edugraph.io/edu/ProperFractions'],
    ])('rejects a noncanonical stored set without repairing it: %s', (...labels) => {
        const before = [...labels];
        expect(() => toPublishedMetadataRow(row({labels}))).toThrow(/noncanonical annotations/);
        expect(labels).toEqual(before);
    });

    it('rejects operational rows that cannot form valid public metadata', () => {
        expect(() => toPublishedMetadataRow(row({ labels: undefined }))).toThrow(/without string labels/);
        expect(() => toPublishedMetadataRow(row({ mode: 'preview', labels: [] }))).toThrow(/unknown mode/);
    });
});
