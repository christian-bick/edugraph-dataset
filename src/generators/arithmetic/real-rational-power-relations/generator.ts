import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {RealRationalPowerProblem} from '../../../types/problems.ts';
import {powerProfiles} from './profiles.ts';
import {RealRationalPowerRelationsGeneratorSchema, type RealRationalPowerRelationsGeneratorConfig} from './spec.ts';

const generatorId = 'real-rational-power-relations';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const numericBases = {negative: [-27, -8, -5, -3, -2], positive: [2, 3, 4, 5, 7, 8, 9, 12, 16, 25, 27], zero: [0]};

export class RealRationalPowerRelationsGenerator implements ProblemGenerator<RealRationalPowerProblem, RealRationalPowerRelationsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = RealRationalPowerRelationsGeneratorSchema;

    generate(config: RealRationalPowerRelationsGeneratorConfig): ProblemStub<RealRationalPowerProblem> {
        validateConfigFields(generatorId, config, ['profile']);
        const profile = powerProfiles[config.profile!];
        if (!profile) throw new GeneratorValidationError(generatorId, 'Expected a supported rational power profile.');
        const {base: baseProfile, exponent, rewrite} = pick(profile.cases);
        const base: RealRationalPowerProblem['base'] = baseProfile.kind === 'number'
            ? {kind: 'number', value: pick(numericBases[baseProfile.domain])}
            : {kind: 'variable', symbol: pick(['x', 't', 'u'] as const), domain: baseProfile.domain};
        return {data: {base, exponent: {...exponent}, rewrite: structuredClone(rewrite)}};
    }
}

export default new RealRationalPowerRelationsGenerator();
