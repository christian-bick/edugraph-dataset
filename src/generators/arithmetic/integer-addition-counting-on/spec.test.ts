import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {extractConfig, generateWithLabels} from '../../../lib/utils.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {IntegerAdditionCountingOnGenerator} from './generator.ts';
import {IntegerAdditionCountingOnGeneratorSchema as schema, spec} from './spec.ts';

describe('integer-addition-counting-on spec', () => {
    it('declares its fixed mathematical family as an invariant', () => {
        expect(spec.generalLabels).toEqual(expect.arrayContaining([Area.AdditionCountingOn]));
        expect(new IntegerAdditionCountingOnGenerator().schema).not.toHaveProperty('strategy');
    });

    it('keeps the same payload family even when the target omits its family labels', () => {
        for (let seed = 0; seed < 30; seed++) {
            setSeed(seed);
            const data = generateWithLabels(new IntegerAdditionCountingOnGenerator(), [])!.data;
            expect(data.strategy).toBe('addition-counting-on');
        }
    });

    it.each([[Scope.NumbersSmaller5, 5], [Scope.NumbersSmaller10, 10], [Scope.NumbersSmaller20, 20]])(
        'resolves %s consistently before generation through both paths', (label, upper) => {
            const [domain] = normalizeSchemaChoices(schema, [label as string], 'generator');
            expect(domain.alternatives.reduce((sum, p) => sum + p.weight!, 0)).toBeCloseTo(1);
            for (const {labels} of domain.alternatives) {
                const planned = resolveSchemaChoices(schema, [label as string], {range: labels});
                const direct = extractConfig(schema, [...labels]);
                expect(planned.config).toEqual(direct.config);
                expect(direct.config.range).toMatchObject(createCanonicalNumericRange(upper as number));
                setSeed(label);
                const stub = generateWithLabels(new IntegerAdditionCountingOnGenerator(), [...labels], spec)!;
                expect(new Set(stub.labels)).toEqual(new Set(labels));
                expect(labels).toContain(stub.data.leftOperand < 10 ? Scope.SingleDigitLargestOperand : Scope.TwoDigitLargestOperand);
                expect(hasCanonicalRangeWitness([stub.data.leftOperand, stub.data.rightOperand, stub.data.answer, 1], direct.config.range!)).toBe(true);
            }
        }
    );

    it('counts ten as an input only when the learner fills the unit steps', () => {
        const request = [Ability.ProcedureUnderstanding, Scope.NumbersSmaller20];
        const [{alternatives}] = normalizeSchemaChoices(schema, request, 'generator');
        expect(alternatives).toHaveLength(2);
        for (const {labels, weight} of alternatives) {
            const {config} = resolveSchemaChoices(schema, request, {range: labels});
            expect(labels).toContain(Scope.TwoDigitLargestOperand);
            expect(labels.includes(Scope.SingleDigitLargestOperand)).toBe(config.range!.leftDigits === 1);
            expect(weight).toBeCloseTo(config.range!.leftDigits === 1 ? 3 / 30 : 27 / 30);
        }
    });

    it('admits only reviewed upper bounds and no positive lower claims', () => {
        expect(schema.range[0].filter(label => label.includes('NumbersSmaller'))).toEqual([Scope.NumbersSmaller5, Scope.NumbersSmaller10, Scope.NumbersSmaller20]);
        const generator = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
        const view = {viewId: 'counting-proof', generalLabels: [Ability.ProcedureExecution], schema: {},
            spec: {viewId: 'counting-proof', generalLabels: [Ability.ProcedureExecution]}};
        for (const label of [Scope.NumbersLargerZero, Scope.NumbersLarger5, Scope.NumbersSmaller1000]) {
            expect(planModelCompatibility({id: 'unsupported-counting', labels: [label, Ability.ProcedureExecution]}, generator, view).supported).toBe(false);
        }
        expect(() => extractConfig(schema, [Scope.NumbersSmaller5, Scope.NumbersSmaller10])).toThrow();
    });
});
