import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {IndexedSequenceProblem} from '../../../types/problems.ts';
import {IndexedSequencesGeneratorSchema, type IndexedSequencesGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number): number => low + Math.floor(random() * (high - low + 1));

export class IndexedSequencesGenerator implements ProblemGenerator<IndexedSequenceProblem, IndexedSequencesGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = IndexedSequencesGeneratorSchema;

    generate(config: IndexedSequencesGeneratorConfig) {
        validateConfigFields('indexed-sequences', config, ['profile']);
        const {profile} = config;
        if (!profile) throw new GeneratorValidationError('indexed-sequences', 'Choose an indexed sequence profile.');
        const family: IndexedSequenceProblem['family'] = profile === 'either' || profile === 'either-recursive'
            ? (integer(0, 1) === 0 ? 'arithmetic' : 'geometric')
            : profile === 'sum' || profile.startsWith('geometric') ? 'geometric' : 'arithmetic';
        const firstIndex = integer(0, 3);
        const finalOffset = integer(4, 7);
        const lastIndex = integer(0, 1) === 0 ? null : firstIndex + finalOffset;
        const firstTerm = integer(4, 15) / 2;
        // A nonunit factor makes multiplicative change visible in the observations.
        const factors = profile === 'geometric-changing' ? [0.5, 1.5, 2, 3] : [0.5, 1, 2, 3];
        const common = family === 'arithmetic' ? [-2, -1.5, 1, 1.5, 2, 3][integer(0, 5)]!
            : factors[integer(0, factors.length - 1)]!;
        const terms = Array.from({length: 4}, (_, offset) => ({
            index: firstIndex + offset,
            value: family === 'arithmetic' ? firstTerm + offset * common : firstTerm * common ** offset
        }));
        const contextualModel = {
            firstTerm: common < 0 ? firstTerm - common * finalOffset : firstTerm,
            lastIndex: firstIndex + finalOffset
        };
        const sumFirst = integer(2, 9);
        const ratio = [0.5, 1, 2, 3][integer(0, 3)]!;
        const count = integer(3, 7);
        const sum = ratio === 1 ? sumFirst * count : sumFirst * (1 - ratio ** count) / (1 - ratio);
        const sumNotation = [['a', 'r', 'n'], ['b', 'q', 'm'], ['c', 'p', 'k']] as const;
        return {data: {kind: 'indexed-sequence' as const, family, firstIndex, lastIndex, firstTerm, common, terms, contextualModel,
            recurrence: profile.endsWith('-recursive') ? {
                initialIndex: firstIndex, initialValue: firstTerm, step: common
            } : null,
            affineIndexLaw: profile === 'affine' ? {coefficient: common, constant: firstTerm - firstIndex * common} : null,
            sumNotation: sumNotation[integer(0, sumNotation.length - 1)]!,
            geometricSum: {firstTerm: sumFirst, ratio, count, sum}}};
    }
}

export default new IndexedSequencesGenerator();
