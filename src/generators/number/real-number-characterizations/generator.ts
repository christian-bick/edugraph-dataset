import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RealNumberCharacterizationProblem} from '../../../types/problems.ts';
import {RealNumberCharacterizationsGeneratorSchema, type RealNumberCharacterizationsGeneratorConfig} from './spec.ts';

const ID = 'real-number-characterizations';

export class RealNumberCharacterizationsGenerator implements ProblemGenerator<
    RealNumberCharacterizationProblem, RealNumberCharacterizationsGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RealNumberCharacterizationsGeneratorSchema;

    generate(config: RealNumberCharacterizationsGeneratorConfig): ProblemStub<RealNumberCharacterizationProblem> {
        validateConfigFields(ID, config, ['domain']);
        switch (config.domain) {
            case 'nonperiodic': {
                const firstRunLength = 1 + Math.floor(random() * 3);
                const displayedDigits = [0, 1, 2, 3].map(index => '1' + '0'.repeat(firstRunLength + index)).join('') + '1';
                return {data: {kind: 'nonperiodic-decimal', displayedDigits, firstRunLength}};
            }
            case 'root': {
                const representations = ['radical', 'equation', 'diagonal'] as const;
                return {data: {kind: 'root-rationality', radicand: 2,
                    representation: representations[Math.floor(random() * representations.length)]!}};
            }
            case 'intervals': {
                const radicand = 2 + Math.floor(random() * 2);
                const representation = random() < 0.5 ? 'radical' : 'fraction';
                const numerator = 43 + Math.floor(random() * 4);
                const value = representation === 'radical' ? '√' + radicand : numerator + '/32';
                const intervals = [1, 2, 3].map(places => {
                    const scale = 10 ** places;
                    const lower = representation === 'radical' ? Math.floor(Math.sqrt(radicand * scale ** 2))
                        : Math.floor(numerator * scale / 32);
                    return {lower: (lower / scale).toFixed(places), upper: ((lower + 1) / scale).toFixed(places), digit: lower % 10};
                });
                return {data: {kind: 'real-decimal-intervals', representation, value, intervals}};
            }
            default:
                throw new GeneratorValidationError(ID, 'Expected a supported real-number domain.');
        }
    }
}
