import {Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {createGenerationSelectionReceipt, planCompatibility} from '../../../lib/compatibility.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw, resolvePlannedConfigurations} from '../../../lib/planned-generation.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {FractionDivisionRelationsGenerator} from './generator.ts';
import {divisionBindingSelections} from './range-fixtures.ts';
import {FractionDivisionRelationsGeneratorSchema as schema, spec} from './spec.ts';

const result = planCompatibility({identity: {targetId: 'division-profiles', generatorId: spec.generatorId, viewId: 'proof'},
    targetLabels: [], generatorLabels: spec.generalLabels, viewLabels: [], fields: normalizeSchemaChoices(schema, [], 'generator')});
if (!result.supported) throw new Error(result.reason);
const plan = result.plan;
const enumeration = enumerateDependencyAuditSelections(plan);
const bindings = divisionBindingSelections(enumeration.selections);
const implementation = new FractionDivisionRelationsGenerator();

it('retains the thirty-eight canonical range bindings across eleven operand/group contexts', () => {
    expect(enumeration.status).toBe('complete');
    expect(bindings).toHaveLength(38);
    const contexts = new Set(bindings.map(selection => {
        const {numberProfile} = extractConfig(schema, selection.labels).config;
        return numberProfile!.operandProfile + ':' + numberProfile!.groupCountProfile;
    }));
    expect(contexts.size).toBe(11);
});

it.each(bindings.map((selection, index) => ({selection, index})))('replays the exact numeric profile for canonical binding $index', ({selection}) => {
    expect(selection.labels.filter(label => label === Scope.NumbersWithZero || label === Scope.NumbersWithoutZero)).toHaveLength(1);
    const receipt = createGenerationSelectionReceipt(plan, selection.choices);
    const sampleKey = 'division-profiles#fraction-division-relations#proof#train#question#inst:0';
    const initialState = getRandomState();
    const direct = extractConfig(schema, selection.labels);
    expect(getRandomState()).toBe(initialState);
    for (let seed = 0; seed < 12; seed++) {
        const replay = {version: 1 as const, sampleKey, seed, attempt: 1, selection: receipt};
        const input = {generator: implementation, viewSchema: {}, plan, sampleKey, seed, attempt: 1, replay};
        const draw = generatePlannedDraw(input);
        expect(draw.labels).toContain(draw.stub!.data.model.completeGroups === 0 ? Scope.NumbersWithZero : Scope.NumbersWithoutZero);
        expect(draw.replay).toEqual(replay);
        expect(generatePlannedDraw(input)).toEqual(draw);
        expect(resolvePlannedConfigurations({...input, generatorSchema: schema}).generatorConfig).toEqual(direct.config);
    }
}, 20_000);

const queries = [
    ...[Scope.NumbersSmaller5, Scope.NumbersSmaller10, Scope.NumbersSmaller20, Scope.NumbersSmaller100]
        .flatMap(upper => [[upper], [upper, Scope.NumbersWithZero], [upper, Scope.NumbersWithoutZero]]),
    [Scope.NumbersSmaller100, Scope.NumbersWithoutZero, Scope.ProperFractions],
    [Scope.NumbersSmaller100, Scope.NumbersWithoutZero, Scope.ProperFractions, Scope.FractionDividend],
    [Scope.NumbersSmaller100, Scope.NumbersWithZero, Scope.ProperFractions, Scope.IntegerDividend]
];
it.each(queries.map(labels => ({labels})))('resolves feasible count profiles across 32 seeds for $labels', ({labels}) => {
    const match = planModelCompatibility({id: 'broad-canonical-division', labels}, {...spec, spec, schema},
        {viewId: 'proof', generalLabels: [], schema: {}, spec: {viewId: 'proof', generalLabels: []}});
    for (let seed = 0; seed < 32; seed++) {
        setSeed(`broad-division:${labels.join('|')}:${seed}`);
        if (!match.supported) {
            expect(() => extractConfig(schema, labels)).toThrow();
            continue;
        }
        const resolved = extractConfig(schema, labels);
        const data = implementation.generate(resolved.config).data;
        expect(data.model.completeGroups === 0).toBe(resolved.config.numberProfile!.groupCountProfile === 'zero');
        expect(resolved.resolvedLabels).toEqual(expect.arrayContaining(labels));
    }
}, 20_000);
