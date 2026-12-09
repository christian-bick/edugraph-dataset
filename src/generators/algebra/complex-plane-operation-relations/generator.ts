import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {ComplexPlaneOperationProblem} from '../../../types/problems.ts';
import {complexPlaneBinary, complexPlaneConjugate, complexPlaneProduct, complexPlanePower, polarPlanePoint} from '../../../types/complex-plane-problems.ts';
import {pick} from '../../ratio/helpers.ts';
import {ComplexPlaneOperationRelationsGeneratorSchema, type ComplexPlaneOperationRelationsGeneratorConfig as Config} from './spec.ts';

const id = 'complex-plane-operation-relations';
export class ComplexPlaneOperationRelationsGenerator implements ProblemGenerator<ComplexPlaneOperationProblem, Config> {
    readonly type = 'arithmetic' as const;
    readonly schema = ComplexPlaneOperationRelationsGeneratorSchema;
    generate(config: Config): {data: ComplexPlaneOperationProblem} {
        validateConfigFields(id, config, ['operation']);
        const {operation} = config;
        if (operation === 'multiply' || operation === 'power') {
            const left = polarPlanePoint(2, pick([30, 60, 90, 120, 150]));
            if (operation === 'power') return {data: complexPlanePower(left, pick([2, 3]))};
            const right = polarPlanePoint(pick([2, 3]), pick([-120, -90, -60, 60, 120]));
            return {data: complexPlaneProduct(left, right)};
        }
        const left = {real: pick([-4, -3, -2]), imaginary: pick([2, 3, 4])};
        if (operation === 'conjugate') return {data: complexPlaneConjugate(left)};
        if (operation === 'add' || operation === 'subtract') {
            const right = {real: pick([2, 3, 4]), imaginary: pick([-4, -3, -2])};
            return {data: complexPlaneBinary(operation, left, right)};
        }
        throw new GeneratorValidationError(id, 'Choose a supported geometric complex operation.');
    }
}
export default new ComplexPlaneOperationRelationsGenerator();
