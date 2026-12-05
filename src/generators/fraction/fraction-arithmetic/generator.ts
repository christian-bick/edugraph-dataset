import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {FractionArithmeticProblem} from '../../../types/problems.ts';
import {fractionArithmeticProfiles, FractionArithmeticGeneratorSchema, type FractionArithmeticGeneratorConfig} from './spec.ts';
import {random} from '../../../lib/random.ts';
import {validateFractionArithmeticRange} from './numeric-domain.ts';
import {generateTenthsHundredthsAddition, generateUnitFractionMultiple, generateWholeNumberFractionProduct, generateBinaryOperation,
    generateDecomposition, generateMixedOperation, generateUnlikeFractionOperation, generateUnlikeMixedOperation} from './cases.ts';

export {createUnlikeFractionOperationProblem, createUnlikeMixedOperationProblem, unlikeFractionMagnitudeRows, unlikeMixedRangeRows} from './cases.ts';

export class FractionArithmeticGenerator implements ProblemGenerator<
    FractionArithmeticProblem,
    FractionArithmeticGeneratorConfig
> {
    type: AbstractProblem['type'] = 'fraction';
    schema = FractionArithmeticGeneratorSchema;

    generate(config: FractionArithmeticGeneratorConfig): ProblemStub<FractionArithmeticProblem> {
        validateConfigFields('fraction-arithmetic', config, config?.numberProfile !== undefined
            ? ['numberProfile'] : ['task', 'usesCommonDenominator', 'operation', 'range']);
        if (config.numberProfile !== undefined) {
            const profile = fractionArithmeticProfiles.find(({value}) => value === config.numberProfile);
            if (!profile) throw new GeneratorValidationError('fraction-arithmetic', 'Choose an admitted fraction arithmetic profile.');
            let remaining = random() * profile.mass;
            const row = profile.value.candidates.find(candidate => (remaining -= candidate.weight) < 0)
                ?? profile.value.candidates.at(-1)!;
            return {data: structuredClone(row.data)};
        }

        const operation = config.operation!;
        if (operation !== 'addition'
            && operation !== 'subtraction'
            && operation !== 'multiplication') {
            throw new GeneratorValidationError(
                'fraction-arithmetic',
                'Operation must be addition, subtraction, or multiplication.'
            );
        }
        if (operation === 'multiplication') {
            if (config.task === 'unit-fraction-multiple') {
                return {data: generateUnitFractionMultiple(config.range!)};
            }
            if (config.task === 'whole-number-fraction-product-proper') {
                return {data: generateWholeNumberFractionProduct('proper', config.range!)};
            }
            if (config.task === 'whole-number-fraction-product-improper') {
                return {data: generateWholeNumberFractionProduct('improper', config.range!)};
            }
            throw new GeneratorValidationError(
                'fraction-arithmetic',
                'Unsupported multiplication task and fraction-result combination.'
            );
        }
        if (config.task === 'unlike-fraction-operation'
            || config.task === 'unlike-fraction-operation-proper'
            || config.task === 'unlike-fraction-operation-improper'
            || config.task === 'unlike-fraction-operation-proper-equivalence'
            || config.task === 'unlike-fraction-operation-improper-equivalence'
            || config.task === 'unlike-mixed-operation'
            || config.task === 'unlike-mixed-operation-equivalence') {
            // Preserve the existing direct-only unconstrained API. Matched
            // source selections always resolve a canonical range capability.
            const range = config.range!.min === 0 && config.range!.max === Number.MAX_SAFE_INTEGER ? undefined : config.range!;
            if (config.usesCommonDenominator) {
                throw new GeneratorValidationError(
                    'fraction-arithmetic',
                    'Unlike original denominators cannot also request CommonDenominator.'
                );
            }
            return {data: config.task.startsWith('unlike-mixed-operation') ? generateUnlikeMixedOperation(operation, range)
                : generateUnlikeFractionOperation(operation, config.task === 'unlike-fraction-operation' ? undefined
                    : config.task.includes('-proper') ? 'proper' : 'improper', range)};
        }
        if (!config.usesCommonDenominator) {
            throw new GeneratorValidationError(
                'fraction-arithmetic',
                'CommonDenominator is required for like-denominator fraction arithmetic.'
            );
        }
        if (config.task === 'tenths-hundredths-addition' && operation === 'addition') {
            validateFractionArithmeticRange(config.range!);
            if (config.range!.max !== 100) throw new GeneratorValidationError('fraction-arithmetic', 'Tenths-to-hundredths scaling requires upper100.');
            return {data: generateTenthsHundredthsAddition()};
        }
        if (config.task === 'fraction-operation') {
            return {data: generateBinaryOperation(operation, config.range!)};
        }
        if (config.task === 'decompose-proper' && operation === 'addition') {
            return {data: generateDecomposition('proper', config.range!)};
        }
        if (config.task === 'decompose-mixed' && operation === 'addition') {
            return {data: generateDecomposition('mixed', config.range!)};
        }
        if (config.task === 'mixed-operation') {
            return {data: generateMixedOperation(operation, config.range!)};
        }
        throw new GeneratorValidationError(
            'fraction-arithmetic',
            'Unsupported fraction form, operation, and task combination.'
        );
    }
}
