import {validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {DecimalStandardDivisionProblem} from '../../../types/problems.ts';
import {buildDecimalStandardDivisionProblem} from '../decimal-standard-division-work.ts';
import {exactDecimal} from '../standard-decimal-helpers.ts';
import {coefficientAt, divisionRoleCases} from './role-profiles.ts';
import {StandardAlgorithmDecimalDivisionGeneratorSchema, type StandardAlgorithmDecimalDivisionGeneratorConfig} from './spec.ts';

const generatorId = 'standard-algorithm-decimal-division';
const randomInteger = (min: number, max: number): number => min + Math.floor(random() * (max - min + 1));
export {buildDecimalStandardDivisionProblem};

/** Construct finite exact relations, then vary supplied dividend precision without changing value. */
export class StandardAlgorithmDecimalDivisionGenerator implements ProblemGenerator<
    DecimalStandardDivisionProblem, StandardAlgorithmDecimalDivisionGeneratorConfig
> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = StandardAlgorithmDecimalDivisionGeneratorSchema;

    generate(config: StandardAlgorithmDecimalDivisionGeneratorConfig): ProblemStub<DecimalStandardDivisionProblem> {
        validateConfigFields(generatorId, config, ['range']);
        const cases = divisionRoleCases(config.range!);
        let remaining = random() * cases.reduce((sum, entry) => sum + entry.weight, 0);
        let profile = cases[cases.length - 1]!;
        for (const entry of cases) {
            remaining -= entry.weight;
            if (remaining < 0) {profile = entry; break;}
        }
        const {divisorCoefficient, divisorScale, quotientScale} = profile.source;
        const quotientCoefficient = coefficientAt(profile, random());
        const rawCoefficient = divisorCoefficient * quotientCoefficient;
        const rawScale = divisorScale + quotientScale;
        let maximumTrim = 0;
        while (maximumTrim < rawScale - 1
            && rawCoefficient % 10 ** (maximumTrim + 1) === 0) maximumTrim++;
        const trim = config.range!.dividendDigits === null ? randomInteger(0, maximumTrim) : rawScale;
        const dividend = exactDecimal(rawCoefficient / 10 ** trim, rawScale - trim, generatorId);
        const divisor = exactDecimal(divisorCoefficient, divisorScale, generatorId);
        return {data: buildDecimalStandardDivisionProblem(dividend.numeral, divisor.numeral)};
    }
}
