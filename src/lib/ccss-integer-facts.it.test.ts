import {resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {Ability, Area, Scope} from 'edugraph-ts';
import {beforeAll, describe, expect, it} from 'vitest';
import {spec as multiplicationFactsSource} from '../spec/ccss/grade-03.ts';
import {productNumberProfiles} from '../generators/fraction/fraction-product-number-profiles.ts';
import {selectWeightedLabelSetMap} from './weighted-profiles.ts';
import {matchTarget} from './matching.ts';
import {loadGeneratorModelCatalog, loadViewModelCatalog, type GeneratorModelDescriptor, type ViewModelDescriptor} from './model-catalog.ts';
import {findLeafModules} from './module-resolver.ts';
import {labelSetHash} from './utils.ts';

const prefix = '3.OA.C.7-compute-within-100';
const targets = multiplicationFactsSource.filter(target => target.id.startsWith(`${prefix}~`));
const integerPairs = [
    ['arithmetic-ops-pairs', 'operations-boxes'],
    ['arithmetic-ops-pairs', 'operations-boxes-inversion'],
    ['arithmetic-ops-pairs', 'operations-vertical'],
    ['arithmetic-ops-pairs', 'operations-vertical-inversion'],
    ['number-array', 'operations-number-array-total']
] as const;
const fractionalPairs = [
    ['fraction-division-relations', 'fractions-general-division-execution'],
    ['fraction-unit-partition-model', 'fractions-division-execution'],
    ['fraction-product-relations', 'fractions-product-word-problem'],
    ['fraction-quotient-model', 'fractions-division-execution'],
    ['unit-dimension-relations', 'measure-unit-composition'],
    ['unit-rate-relations', 'unit-rate-problem'],
    ['fraction-arithmetic', 'fractions-operation-model']
] as const;
let generators: Map<string, GeneratorModelDescriptor>, views: Map<string, ViewModelDescriptor>;
beforeAll(async () => {
    const generatorIds = new Set([...integerPairs, ...fractionalPairs].map(([id]) => id));
    const viewIds = new Set([...integerPairs, ...fractionalPairs].map(([, id]) => id));
    const generatorRoot = fileURLToPath(new URL('../generators', import.meta.url));
    const viewRoot = fileURLToPath(new URL('../visuals/views', import.meta.url));
    const selected = (root: string, ids: ReadonlySet<string>) => new Map(findLeafModules(root)
        .filter(module => ids.has(module.id)).map(module => [module.id, resolve(module.absolutePath, 'spec.ts')]));
    const [generatorModels, viewModels] = await Promise.all([
        loadGeneratorModelCatalog(generatorRoot, undefined, selected(generatorRoot, generatorIds)),
        loadViewModelCatalog(viewRoot, undefined, selected(viewRoot, viewIds))
    ]);
    generators = new Map(generatorModels.map(model => [model.generatorId, model]));
    views = new Map(viewModels.map(model => [model.viewId, model]));
    expect(generators.size).toBe(generatorIds.size);
    expect(views.size).toBe(viewIds.size);
});

// The old story profiles claimed division only when the product was partitioned.
// Reconstruct those capabilities locally, keeping current matching untouched.
function historicalProduct(generator: GeneratorModelDescriptor) {
    const choices = productNumberProfiles.relation.map(({labels, value, mass}) => [
        labels.includes(Scope.EqualShares) ? [...labels, Area.Division] : labels, value, mass
    ] as const);
    const alternatives = choices.map(([labels]) => labels);
    const numberProfile = [[...new Set(alternatives.flat())], selectWeightedLabelSetMap(choices), alternatives] as const;
    return {...generator, matchingSourceHash: undefined, labels: [...generator.labels, Area.Division], schema: {numberProfile}};
}

describe('Grade 3 multiplication and division fact domain', () => {
    it('keeps eight operation/range variants while explicitly constraining each to integers', () => {
        expect(targets).toHaveLength(8);
        for (const target of targets) {
            expect(target.labels).toContain(Scope.IntegerNumbers);
            expect(target.labels).toContain(Scope.TwoOperands);
            expect(target.labels.filter(label => [Area.Multiplication, Area.Division].includes(label as never))).toHaveLength(1);
        }
        expect(new Set(targets.map(target => labelSetHash(target.labels.filter(label => label !== Scope.IntegerNumbers)))))
            .toEqual(new Set(['31bb489d', '5fb5243b', '8cd921f2', '9fc81fc1', 'a9e73bf2', 'b09c1d41', 'c4a22dc8', 'f7f6264e']));
    });

    it('keeps bare fraction division separate from composing units', () => {
        const generator = generators.get('unit-dimension-relations')!;
        const view = views.get('measure-unit-composition')!;
        for (const roles of [[Scope.FractionDividend, Scope.FractionDivisor], [Scope.FractionDividend, Scope.IntegerDivisor],
            [Scope.IntegerDividend, Scope.FractionDivisor]]) {
            const labels = [Area.Division, ...roles, Scope.NumbersWithoutNegatives, Ability.ProcedureExecution];
            expect(matchTarget({id: 'bare', labels}, generator, view)).toMatchObject({
                matched: false, reason: 'missing-required-label', label: Area.UnitDimensionality
            });
            expect(matchTarget({id: 'units', labels: [...labels, Area.UnitDimensionality]}, generator, view).matched).toBe(true);
        }
    });

    it('preserves all 36 original integer routes under the new hashes and excludes the 40 newly exposed fractional routes', () => {
        const oldProduct = historicalProduct(generators.get('fraction-product-relations')!);
        let integerRoutes = 0, newlyExposedFractionalRoutes = 0;
        for (const target of targets) {
            const labels = target.labels.filter(label => label !== Scope.IntegerNumbers);
            const original = {id: `${prefix}~${labelSetHash(labels)}`, labels};
            expect(original.id).not.toBe(target.id);
            for (const [generatorId, viewId] of integerPairs) {
                const generator = generators.get(generatorId)!, view = views.get(viewId)!;
                const before = matchTarget(original, generator, view), after = matchTarget(target, generator, view);
                expect(after.matched, `${target.id} at ${generatorId}/${viewId}`).toBe(before.matched);
                if (before.matched) integerRoutes++;
            }
            for (const [generatorId, viewId] of fractionalPairs) {
                const generator = generators.get(generatorId)!, view = views.get(viewId)!;
                // Recreate the historical view declarations before the current task boundaries.
                const previouslyUnrestricted = viewId === 'fractions-operation-model' || viewId === 'unit-rate-problem'
                    || viewId === 'measure-unit-composition';
                const previousView = previouslyUnrestricted
                    ? {...view, matchingSourceHash: undefined, spec: {...view.spec, compatibility: []}}
                    : view;
                // Mixed integer/fraction profiles can satisfy IntegerNumbers through the whole-number operand alone.
                const previousTarget = viewId === 'fractions-operation-model' ? target : original;
                const previousGenerator = generatorId === 'fraction-product-relations' ? oldProduct : generator;
                if (matchTarget(previousTarget, previousGenerator, previousView).matched) newlyExposedFractionalRoutes++;
                expect(matchTarget(target, generator, view).matched, `${target.id} at ${generatorId}/${viewId}`).toBe(false);
            }
        }
        expect(integerRoutes).toBe(36);
        expect(newlyExposedFractionalRoutes).toBe(40);
    });
});
