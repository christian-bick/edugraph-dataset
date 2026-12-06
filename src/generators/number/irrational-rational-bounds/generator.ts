import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {IrrationalRationalBoundsProblem} from '../../../types/problems.ts';
import type {RationalSquareRootBounds} from '../../../types/real-number-problems.ts';
import {IrrationalRationalBoundsGeneratorSchema, type IrrationalRationalBoundsGeneratorConfig} from './spec.ts';

const ID = 'irrational-rational-bounds';
const pick = <T>(values: readonly T[]): T => values[Math.floor(random() * values.length)]!;
const roots = [2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 17, 18, 19, 20, 21, 22, 23, 24];

function squareRootBounds(radicand: number): RationalSquareRootBounds {
    return {radicand, bounds: [0, 1, 2].map(places => {
        const scale = 10 ** places;
        const lower = Math.floor(Math.sqrt(radicand * scale ** 2));
        return {lower: lower / scale, upper: (lower + 1) / scale, places};
    })};
}

function comparisonCandidates() {
    const radicands = Array.from({length: 48}, (_, i) => i + 2).filter(n => !Number.isInteger(Math.sqrt(n)));
    const candidates = {shiftedSmaller: [] as [number, number, number][], shiftedLarger: [] as [number, number, number][]};
    for (const shifted of radicands) {
        for (const plain of radicands) {
            if (plain <= shifted) continue;
            for (const addend of [1, 2, 3]) {
                const shiftedTenths = Math.floor(Math.sqrt(100 * shifted)) + 10 * addend;
                const plainTenths = Math.floor(Math.sqrt(100 * plain));
                if (shiftedTenths !== plainTenths) continue;
                const shiftedHundredths = Math.floor(Math.sqrt(10_000 * shifted)) + 100 * addend;
                const plainHundredths = Math.floor(Math.sqrt(10_000 * plain));
                if (shiftedHundredths + 1 < plainHundredths) candidates.shiftedSmaller.push([shifted, plain, addend]);
                if (plainHundredths + 1 < shiftedHundredths) candidates.shiftedLarger.push([shifted, plain, addend]);
            }
        }
    }
    return candidates;
}

const comparisons = comparisonCandidates();

export class IrrationalRationalBoundsGenerator implements ProblemGenerator<IrrationalRationalBoundsProblem, IrrationalRationalBoundsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = IrrationalRationalBoundsGeneratorSchema;

    generate(config: IrrationalRationalBoundsGeneratorConfig): ProblemStub<IrrationalRationalBoundsProblem> {
        validateConfigFields(ID, config, ['profile']);
        const radicand = pick(roots);
        const root = squareRootBounds(radicand);
        if (config.profile === 'location') {
            const left = root.bounds[0]!.lower;
            const tenths = Math.round(root.bounds[1]!.lower * 100);
            const hundredths = Math.round(root.bounds[2]!.lower * 100);
            const tickValues = Array.from({length: 11}, (_, index) => left + index / 10);
            const zoom = {
                tenthsIndex: tenths / 10 - left * 10,
                tickValues: Array.from({length: 11}, (_, index) => (tenths + index) / 100),
                hundredthsIndex: hundredths - tenths
            };
            return {data: {kind: 'irrational-location', root, tickValues, zoom}};
        }
        if (config.profile === 'expression') {
            const addend = pick([1, 2, 3, 4, 5]);
            const {lower, upper} = root.bounds[2]!;
            return {data: {kind: 'irrational-expression', root, addend, lower: lower + addend, upper: upper + addend}};
        }
        if (config.profile === 'less' || config.profile === 'greater') {
            const shiftIsSmaller = random() < 0.5;
            const [shifted, plain, addend] = pick(shiftIsSmaller ? comparisons.shiftedSmaller : comparisons.shiftedLarger);
            const augmented = {root: squareRootBounds(shifted), addend};
            const unshifted = {root: squareRootBounds(plain), addend: 0};
            const [lower, upper] = shiftIsSmaller ? [augmented, unshifted] : [unshifted, augmented];
            const less = config.profile === 'less';
            return {data: {kind: 'irrational-comparison', left: less ? lower : upper, right: less ? upper : lower,
                order: less ? '<' : '>'}};
        }
        throw new GeneratorValidationError(ID, 'Expected a supported irrational-bounds profile.');
    }
}
