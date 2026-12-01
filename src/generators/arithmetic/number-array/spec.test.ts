import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {extractConfig, findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {createLabelDependencyEvaluator} from '../../../lib/label-dependencies.ts';
import {setSeed} from '../../../lib/random.ts';
import {NumberArrayGenerator} from './generator.ts';
import {NumberArrayGeneratorSchema as schema, spec} from './spec.ts';
import {arrayCandidates, arrayOperations, arrayProfiles, arrayOperands, arrayProfileLabels} from './profiles.ts';

describe('NumberArrayGenerator spec integration', () => {
    const generator = new NumberArrayGenerator();
    it('resolves every feasible configuration through direct and planned bindings', () => {
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        const evaluator = createLabelDependencyEvaluator();
        for (const [area, operation] of arrayOperations) for (const {profile, labels: profileLabels} of arrayProfiles) {
            if (!arrayCandidates(operation, profile).length) continue;
            const labels = [area, ...profileLabels], direct = extractConfig(schema, labels);
            const planned = resolveSchemaChoices(schema, labels, {operation: [area], profile: profileLabels});
            expect(planned.config).toEqual(direct.config);
            expect(direct.config).toEqual({operation, profile});
            const assessed = evaluator.evaluate([...spec.generalLabels, ...planned.resolvedLabels]);
            expect(assessed.assessments.filter(item => ['operandCount', 'operandDigits'].includes(item.facet))
                .every(item => item.status === 'satisfied')).toBe(true);
        }
    });
    it('offers exact three, four and five-addend profiles for the previous unspecified addition route', () => {
        const domain = normalizeSchemaChoices(schema, [Area.Addition, Area.IteratedOperation], 'generator')
            .find(item => item.field === 'profile')!;
        expect(new Set(domain.alternatives.map(item => arrayProfiles.find(row =>
            row.labels.length === item.labels.length && row.labels.every(label => item.labels.includes(label)))!.profile.operandCount)))
            .toEqual(new Set([3, 4, 5]));
        for (const countLabel of [Scope.ThreeOperands, Scope.FourOperands, Scope.OperandCardinality]) {
            for (let seed = 0; seed < 16; seed++) {
                setSeed(seed);
                const stub = generateWithLabels(generator, [Area.Addition, Area.IteratedOperation, countLabel])!;
                const count = countLabel === Scope.ThreeOperands ? 3 : countLabel === Scope.FourOperands ? 4 : 5;
                expect(stub.data.addends).toHaveLength(count);
                expect(stub.labels).toContain(countLabel);
            }
        }
    });
    it('retains above20 binary addition with truthful two-digit widths', () => {
        for (let seed = 0; seed < 30; seed++) {
            setSeed(seed);
            const stub = generateWithLabels(generator, [Area.Addition, Scope.TwoOperands, Scope.NumbersSmaller100])!;
            expect(stub.data.rows).toBe(2);
            expect(stub.data.columns).toBeGreaterThanOrEqual(11);
            expect(stub.data.columns).toBeLessThanOrEqual(20);
            expect(stub.labels).toEqual(expect.arrayContaining([Scope.TwoDigitSmallestOperand, Scope.TwoDigitLargestOperand]));
        }
        expect(() => extractConfig(schema, [Area.Addition, Scope.TwoOperands, Area.IteratedOperation])).toThrow();
    });
    it.each(arrayOperations)('preserves the %s target route with count and width selected before the draw', (area, operation) => {
        for (let seed = 0; seed < 16; seed++) {
            setSeed(seed);
            const stub = generateWithLabels(generator, [area, Scope.NumberArray, Ability.ProcedureExecution])!;
            expect(stub.data.operation).toBe(operation);
            const operands = arrayOperands(stub.data);
            expect(stub.labels.some(label => /DigitLargestOperand$/.test(label))).toBe(true);
            if (operation !== 'addition') expect(operands).toHaveLength(2);
            expect(stub.labels.filter(label => arrayProfileLabels.includes(label))).not.toHaveLength(0);
        }
        expect(spec.generalLabels).not.toContain(Area.GroupRecognition);
        expect(spec.generalLabels).not.toContain(Scope.EqualShares);
    });
});
