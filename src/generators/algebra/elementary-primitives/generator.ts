import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {polynomialPrimitiveProblem, reciprocalPrimitiveProblem} from '../../../types/elementary-primitive-problems.ts';
import type {ProblemGenerator} from '../../../types/ml-engine.ts';
import type {PolynomialCoefficients} from '../../../types/polynomial-operation-problems.ts';
import type {ElementaryPrimitiveProblem} from '../../../types/problems.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {ElementaryPrimitivesGeneratorSchema, type ElementaryPrimitivesGeneratorConfig} from './spec.ts';

const id = 'elementary-primitives';
const leading = [-4, -3, -2, 1, 2, 3, 4] as const;

function polynomial(): PolynomialCoefficients {
    const belowLeading = Array.from({length: randomInteger(1, 3)}, () => randomInteger(-4, 4));
    return [belowLeading[0]!, ...belowLeading.slice(1), pick(leading)];
}

export class ElementaryPrimitivesGenerator implements ProblemGenerator<ElementaryPrimitiveProblem, ElementaryPrimitivesGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ElementaryPrimitivesGeneratorSchema;

    generate(config: ElementaryPrimitivesGeneratorConfig) {
        validateConfigFields(id, config, ['task']);
        const {task} = config;
        switch (task) {
            case 'family': {
                const start = randomInteger(-3, 0);
                return {data: polynomialPrimitiveProblem(task, polynomial(), [start, start + randomInteger(2, 5)])};
            }
            case 'definite': {
                const start = randomInteger(-3, 1);
                const end = start + randomInteger(1, 4);
                const reversed = pick([true, false]);
                if (pick(['odd', 'polynomial', 'polynomial']) === 'odd') {
                    const radius = randomInteger(1, 3);
                    return {data: polynomialPrimitiveProblem(task, [0, pick(leading)], reversed ? [radius, -radius] : [-radius, radius])};
                }
                return {data: polynomialPrimitiveProblem(task, polynomial(), reversed ? [end, start] : [start, end])};
            }
            case 'reciprocal': {
                const first = randomInteger(1, 4);
                const second = randomInteger(first + 1, 6);
                return {data: reciprocalPrimitiveProblem(pick([true, false]) ? [first, second] : [second, first])};
            }
            default:
                throw new GeneratorValidationError(id, 'Expected one supported primitive task.');
        }
    }
}
