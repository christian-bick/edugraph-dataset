import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {NumberOperationResultProofViewSchema, spec as view} from '../../../visuals/views/numbers/number-operation-result-proof/spec.ts';
import {RealNumberOperationResultsGenerator} from './generator.ts';
import {spec} from './spec.ts';

const generator = new RealNumberOperationResultsGenerator();

function admits(labels: string[]) {
    return planCompatibility({
        identity: {targetId: 'operation-proof', generatorId: spec.generatorId, viewId: view.viewId},
        generatorLabels: spec.generalLabels, viewLabels: view.generalLabels,
        targetLabels: labels, viewRules: view.compatibility,
        fields: [...normalizeSchemaChoices(generator.schema, labels, 'generator'),
            ...normalizeSchemaChoices(NumberOperationResultProofViewSchema, labels, 'view')]
    }).supported;
}

describe('number-operation proof matching', () => {
    it('leaves the Grade 8 rational-decimal periodicity argument to its own projection', () => {
        expect(admits([Area.RationalNumberCharacterization, Scope.RationalNumbers, Ability.DeductiveReasoning])).toBe(false);
    });

    it.each([[Area.Addition, 'sum'], [Area.Multiplication, 'product']] as const)('binds %s to the proper operands and proof method', (area, operation) => {
        const common = [Area.RationalNumberCharacterization, Scope.RationalNumbers, area];
        const rational = [...common, Area.OperationClosure];
        const mixed = [...common, Area.NumberOperationResultTypes, Scope.IrrationalNumbers];
        const abilities = [Ability.DeductiveReasoning, Ability.TextualArticulation];
        expect(generateWithLabels(generator, rational)?.data).toMatchObject({kind: 'rational-closure', operation});
        expect(generateWithLabels(generator, mixed)?.data).toMatchObject({kind: 'mixed-rationality', operation});
        expect(admits([...rational, ...abilities, Scope.DirectProof])).toBe(true);
        expect(admits([...mixed, ...abilities, Scope.ProofByContradiction])).toBe(true);
        expect(admits([...rational, ...abilities, Scope.ProofByContradiction])).toBe(false);
        expect(admits([...mixed, ...abilities, Scope.DirectProof])).toBe(false);
    });
});
