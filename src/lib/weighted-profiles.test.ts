import {describe, expect, it, vi} from 'vitest';
import {Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap, weightedNumberField} from './weighted-profiles.ts';
import {normalizeSchemaChoices, resolveSchemaChoices, validateSchemaChoiceContracts} from './schema-choices.ts';
import {hasStaticResolution} from './static-resolvers.ts';
import {extractConfig} from './utils.ts';
import {withLabelChoices} from '../types/schema.ts';
import {planCompatibility, sampleGenerationPlan, validateGenerationPlan, validateGenerationSelectionReceipt} from './compatibility.ts';
import {random, setSeed} from './random.ts';

const mappings = [
    [[Scope.FractionNumbers, Scope.UnitFractions], {profile: 'unit'}, 0.25],
    [[Scope.FractionNumbers, Scope.ImproperFractions], {profile: 'improper'}, 0.5],
    [[Scope.FractionNumbers, Scope.UnitFractions, Scope.ImproperFractions], {profile: 'mixed-set'}, 0.25]
] as const;
const supported = [...new Set(mappings.flatMap(([labels]) => labels))];
const schema = {profile: [supported, selectWeightedLabelSetMap(mappings), mappings.map(([labels]) => labels)]} as const;
const buildPlan = () => {
    const result = planCompatibility({identity: {targetId: 'target', generatorId: 'generator', viewId: 'view'},
        targetLabels: [Scope.FractionNumbers], generatorLabels: [], viewLabels: [],
        fields: normalizeSchemaChoices(schema, [Scope.FractionNumbers], 'generator')});
    if (!result.supported) throw new Error(JSON.stringify(result));
    return result.plan;
};

describe('weighted mathematical profiles', () => {
    it('keeps label order, values and resolver metadata aligned when assembling a number field', () => {
        const unit = {form: 'unit'};
        const profiles = [
            {labels: ['unit', 'proper'], value: unit, mass: 2},
            {labels: [], value: {form: 'other'}, mass: 3},
            {labels: ['proper', 'single'], value: unit, mass: 1}
        ];
        const restrictions = [{whenAll: ['context'], alternatives: [profiles[0].labels]}];
        const [supported, resolve, alternatives] = weightedNumberField(profiles, restrictions);

        expect(supported).toEqual(['unit', 'proper', 'single']);
        expect(alternatives).toEqual([['unit', 'proper'], [], ['proper', 'single']]);
        expect(resolve(['single', 'proper'])).toBe(unit);
        expect(resolve([])).toBe(profiles[1].value);
        expect(hasStaticResolution(resolve)).toBe(true);
        expect(resolve.labelChoices).toEqual({
            kind: 'alternatives', alternatives, restrictions, weights: [2, 3, 1],
            defaults: [{labels: []}], equivalenceGroups: [[profiles[0].labels, profiles[2].labels]]
        });
    });

    it('keeps every complete broad-request profile regardless of refinement count', () => {
        const plan = buildPlan();
        expect(plan.domains[0].alternatives).toHaveLength(3);
        expect(plan.domains[0].alternatives.map(item => item.priority)).toEqual([2, 2, 2]);
        expect(plan.domains[0].alternatives.map(item => item.weight).sort()).toEqual([0.25, 0.25, 0.5]);
        expect(hasStaticResolution(schema.profile[1])).toBe(true);
        expect(resolveSchemaChoices(schema, [Scope.FractionNumbers], {profile: mappings[2][0]}).config)
            .toEqual({profile: {profile: 'mixed-set'}});
    });
    it('serializes weights in the plan identity and validates receipts without consuming entropy', () => {
        const plan = buildPlan();
        const json = JSON.parse(JSON.stringify(plan));
        expect(validateGenerationPlan(json)).toEqual(plan);
        const receipt = sampleGenerationPlan(plan, () => 0.7);
        expect(validateGenerationSelectionReceipt(plan, receipt)).toEqual(receipt);
        json.domains[0].alternatives[0].weight *= 2;
        expect(() => validateGenerationPlan(json)).toThrow(/hash/);
        for (const weight of [0, -1, Infinity, NaN, '1']) {
            const malformed = structuredClone(plan) as any;
            malformed.domains[0].alternatives[0].weight = weight;
            expect(() => validateGenerationPlan(malformed)).toThrow(/weight/);
        }
    });
    it('makes direct resolution and planned selection use the same masses and precedence', () => {
        const plan = buildPlan();
        for (let seed = 0; seed < 100; seed++) {
            setSeed(seed);
            const receipt = sampleGenerationPlan(plan, random);
            const selected = plan.domains[0].alternatives.find(item => item.id === receipt.choices[0].alternativeId)!;
            const expected = resolveSchemaChoices(schema, [Scope.FractionNumbers], {profile: selected.labels});
            setSeed(seed);
            expect(extractConfig(schema, [Scope.FractionNumbers])).toEqual(expected);
        }
        const incomplete = {profile: [[...supported, Scope.NonUnitFractions], schema.profile[1], schema.profile[2]]} as const;
        expect(() => extractConfig(incomplete, [Scope.NonUnitFractions])).toThrow(/cannot complete/);
    });
    it('conditions joint assignment masses on compatibility instead of sampling grouped rows uniformly', () => {
        const result = planCompatibility({identity: {targetId: 't', generatorId: 'g', viewId: 'v'},
            targetLabels: [], generatorLabels: [], viewLabels: [], fields: [
                {owner: 'generator', field: 'a', alternatives: [
                    {id: 'off', labels: [], weight: 1}, {id: 'on', labels: ['a'], weight: 2}]},
                {owner: 'generator', field: 'b', alternatives: [
                    {id: 'off', labels: [], weight: 1}, {id: 'on', labels: ['b'], weight: 3}]}
            ], generatorRules: [{id: 'same', predicate: q => q.exact('generator', 'a') === q.exact('generator', 'b')}]});
        if (!result.supported) throw new Error(JSON.stringify(result));
        const choices = (draw: number) => sampleGenerationPlan(result.plan, () => draw).choices.map(c => c.alternativeId);
        expect(choices(0.1428)).toEqual(['off', 'off']);
        expect(choices(1 / 7)).toEqual(['on', 'on']);
    });
    it('keeps correlated masses invariant under independent extreme field rescaling', () => {
        for (const scale of [1, 1e300, 1e-300]) {
            const result = planCompatibility({identity: {targetId: 't', generatorId: 'g', viewId: 'v'},
                targetLabels: [], generatorLabels: [], viewLabels: [], fields: ['a', 'b'].map(field => ({
                    owner: 'generator' as const, field, alternatives: [
                        {id: 'off', labels: [], weight: scale}, {id: 'on', labels: [field], weight: 2 * scale}]
                })), generatorRules: [{id: 'same', predicate: q => q.exact('generator', 'a') === q.exact('generator', 'b')}]});
            if (!result.supported) throw new Error(JSON.stringify(result));
            expect(sampleGenerationPlan(result.plan, () => 0.199).choices.map(c => c.alternativeId)).toEqual(['off', 'off']);
            expect(sampleGenerationPlan(result.plan, () => 0.2).choices.map(c => c.alternativeId)).toEqual(['on', 'on']);
        }
    });
    it('keeps prior-field resolver context separate from original-target admission', () => {
        const entries = [[['a'], 'first', 1], [['b'], 'second', 1]] as const;
        const resolver = selectWeightedLabelSetMap(entries, {restrictions: [{whenAll: ['context'], alternatives: [['a']]}]});
        withLabelChoices(resolver, {...resolver.labelChoices!, contextLabels: ['context'], resolvedContext: true});
        const contextual = {provider: ['context'], profile: [['a', 'b'], resolver, entries.map(([labels]) => labels)]} as const;
        const draws = new Set<string>();
        for (let seed = 0; seed < 30; seed++) {
            setSeed(seed);
            draws.add(extractConfig(contextual, []).config.profile!);
        }
        expect(draws).toEqual(new Set(['first', 'second']));
        expect(extractConfig(contextual, ['context']).config.profile).toBe('first');
    });
    it('preserves coarse target domains in both direct and planned metadata completion', () => {
        const entries = [
            [[Scope.IntegerNumbers], 'integers', 1],
            [[Scope.IntegerNumbers, Scope.FractionNumbers, Scope.UnitFractions], 'fractions', 1]
        ] as const;
        const resolver = selectWeightedLabelSetMap(entries, {restrictions: [{
            whenAll: [Scope.IntegerNumbers], whenNone: [Scope.FractionNumbers], relation: 'capability',
            alternatives: [entries[0][0]]
        }]});
        const choices = {profile: [[Scope.IntegerNumbers, Scope.FractionNumbers, Scope.UnitFractions], resolver,
            entries.map(([labels]) => labels)]} as const;
        expect(normalizeSchemaChoices(choices, [Scope.IntegerNumbers], 'generator')[0].alternatives.map(a => a.labels))
            .toEqual([[Scope.IntegerNumbers]]);
        expect(extractConfig(choices, [Scope.IntegerNumbers]).config.profile).toBe('integers');
        expect(extractConfig(choices, [Scope.IntegerNumbers, Scope.UnitFractions]).config.profile).toBe('fractions');
        expect(normalizeSchemaChoices(choices, [], 'generator')[0].alternatives).toHaveLength(2);
    });
    it('rejects invalid restriction contracts and intersects active restrictions without resolver calls', () => {
        const entries = [[['a'], 1, 1], [['b'], 2, 1]] as const;
        for (const restriction of [{alternatives: [['outside']]}, {alternatives: [['a']], relation: 'invalid'},
            {alternatives: null}, {whenAll: ['a', 'a'], alternatives: [['a']]}]) {
            const resolver = selectWeightedLabelSetMap(entries, {restrictions: [restriction as never]});
            expect(() => validateSchemaChoiceContracts({p: [['a', 'b'], resolver]})).toThrow();
        }
        const resolver = selectWeightedLabelSetMap(entries, {restrictions: [
            {whenAll: ['context'], alternatives: [['a']]}, {whenNone: ['absent'], alternatives: [['b']]}
        ]});
        expect(normalizeSchemaChoices({p: [['a', 'b'], resolver]}, ['context'], 'generator')[0].alternatives).toEqual([]);
    });
    it('rejects missing or invalid authored weights without running the value resolver', () => {
        for (const weights of [[], [1], [0, 1], [-1, 2], [Infinity, 2]]) {
            const resolver = vi.fn(() => 'unused');
            const invalid = {profile: [['a', 'b'], withLabelChoices(resolver,
                {kind: 'alternatives', alternatives: [['a'], ['b']], weights})]} as const;
            expect(() => validateSchemaChoiceContracts(invalid)).toThrow(/weights/);
            expect(resolver).not.toHaveBeenCalled();
        }
        for (const weight of [0, -1, NaN, Infinity]) {
            expect(() => selectWeightedLabelSetMap([[['a'], 1, weight]])).toThrow(/masses/);
        }
        expect(() => selectWeightedLabelSetMap([])).toThrow(/masses/);
    });
});
