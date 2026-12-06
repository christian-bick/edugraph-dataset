import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {IrrationalRationalBoundsProblem} from '../../../types/problems.ts';
import type {RationalSquareRootBounds} from '../../../types/grade-08-number.ts';
import {IrrationalRationalBoundsGeneratorSchema, type IrrationalRationalBoundsGeneratorConfig} from './spec.ts';

const ID = 'irrational-rational-bounds';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;

function squareRootBounds(radicand: number): RationalSquareRootBounds {
    return {radicand, bounds: [0, 1, 2].map(places => {
        const scale = 10 ** places;
        const lower = Math.floor(Math.sqrt(radicand * scale ** 2));
        return {lower: lower / scale, upper: (lower + 1) / scale, places};
    })};
}

export class IrrationalRationalBoundsGenerator implements ProblemGenerator<IrrationalRationalBoundsProblem, IrrationalRationalBoundsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = IrrationalRationalBoundsGeneratorSchema;

    generate(config: IrrationalRationalBoundsGeneratorConfig): ProblemStub<IrrationalRationalBoundsProblem> {
        validateConfigFields(ID, config, ['profile']);
        const radicand = pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24]);
        const root = squareRootBounds(radicand);
        if (config.profile === 'location') {
            const left = root.bounds[0]!.lower;
            const tickValues = Array.from({length: 11}, (_, index) => left + index / 10);
            return {data: {kind: 'irrational-location', root, tickValues}};
        }
        if (config.profile === 'expression') {
            const addend = pick([1, 2, 3, 4, 5]);
            const {lower, upper} = root.bounds[2]!;
            return {data: {kind: 'irrational-expression', root, addend, lower: lower + addend, upper: upper + addend}};
        }
        if (config.profile === 'less' || config.profile === 'greater') {
            const [lowerRadicand, upperRadicand] = pick([[2, 3], [5, 6], [7, 8], [10, 11], [14, 15], [20, 21]] as const);
            const lower = squareRootBounds(lowerRadicand);
            const upper = squareRootBounds(upperRadicand);
            const less = config.profile === 'less';
            return {data: {kind: 'irrational-comparison', left: less ? lower : upper, right: less ? upper : lower,
                order: less ? '<' : '>'}};
        }
        throw new GeneratorValidationError(ID, 'Expected a supported irrational-bounds profile.');
    }
}
