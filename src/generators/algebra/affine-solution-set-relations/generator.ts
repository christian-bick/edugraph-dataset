import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {AffineSolutionSetProblem} from '../../../types/affine-solution-set-problems.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {AffineSolutionSetRelationsGeneratorSchema, type AffineSolutionSetRelationsGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));
const letterSets = [['x', 'a', 'b', 'c', 'd'], ['y', 'p', 'q', 'r', 's'], ['t', 'a', 'k', 'm', 'n']] as const;

export class AffineSolutionSetRelationsGenerator implements ProblemGenerator<AffineSolutionSetProblem, AffineSolutionSetRelationsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = AffineSolutionSetRelationsGeneratorSchema;

    generate(config: AffineSolutionSetRelationsGeneratorConfig) {
        validateConfigFields('affine-solution-set-relations', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('affine-solution-set-relations', 'Choose the linear relation type.');
        if (profile === 'parameterized') {
            return {data: {kind: 'parameterized' as const, letters: letterSets[integer(0, 2)]!}};
        }
        const leftCoefficient = integer(-7, 7);
        const pivot = integer(-5, 5);
        const leftConstant = integer(-12, 12);
        const difference = integer(-9, 9);
        const comparison = (['<', '≤', '>', '≥'] as const)[integer(0, 3)]!;
        const inclusive = comparison === '≤' || comparison === '≥';
        const less = comparison === '<' || comparison === '≤';
        const constantTruth = difference === 0 ? inclusive : less ? difference > 0 : difference < 0;
        const solution = pivot === 0 ? constantTruth ? 'all' : 'empty' : less === (pivot > 0) ? 'below' : 'above';
        const threshold = pivot === 0 ? null : makeSignedRational(difference * Math.sign(pivot), Math.abs(pivot));
        const data = {kind: 'inequality' as const, leftCoefficient, leftConstant,
            rightCoefficient: leftCoefficient - pivot, rightConstant: leftConstant + difference,
            comparison, solution, inclusive, threshold} satisfies AffineSolutionSetProblem;
        return {data};
    }
}
