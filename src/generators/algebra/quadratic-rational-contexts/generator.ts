import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {QuadraticRationalContextProblem} from '../../../types/problems.ts';
import type {NonlinearQuantityContext} from '../../../types/quadratic-rational-context-problems.ts';
import {quadraticRationalContext} from '../../../types/problem-guards/quadratic-rational-context.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {QuadraticRationalContextsGeneratorSchema, type QuadraticRationalContextsGeneratorConfig} from './spec.ts';

function quadratic(): NonlinearQuantityContext {
    const groups = randomInteger(2, 5), extra = randomInteger(1, 6);
    return pick([true, false]) ? {kind: 'garden-plots', plots: groups, extraLength: extra}
        : {kind: 'seating-sections', sections: groups, extraSeats: extra};
}

function rational(): NonlinearQuantityContext {
    const base = randomInteger(2, 16), shared = pick([36, 48, 60, 72, 90, 96, 120, 144, 180]);
    return pick([true, false]) ? {kind: 'shared-fee', base, shared}
        : {kind: 'station-budget', base, shared, fewerTasks: randomInteger(1, 4)};
}

export class QuadraticRationalContextsGenerator implements ProblemGenerator<QuadraticRationalContextProblem, QuadraticRationalContextsGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = QuadraticRationalContextsGeneratorSchema;
    generate(config: QuadraticRationalContextsGeneratorConfig): ProblemStub<QuadraticRationalContextProblem> {
        validateConfigFields('quadratic-rational-contexts', config, ['family', 'roles']);
        if ((config.family !== 'quadratic' && config.family !== 'rational' && config.family !== 'grouped')
            || !config.roles || !['dependency', 'model', 'locus'].includes(config.roles)) {
            throw new GeneratorValidationError('quadratic-rational-contexts', 'Choose a rule family and a quantity relationship.');
        }
        const context: NonlinearQuantityContext = config.family === 'grouped'
            ? {kind: 'garden-plots', plots: randomInteger(2, 5), extraLength: randomInteger(1, 6)}
            : config.family === 'quadratic' ? quadratic() : rational();
        const minimum = context.kind === 'station-budget' ? context.fewerTasks + 1 : randomInteger(1, 4);
        const maximum = minimum + randomInteger(3, 8);
        return {data: quadraticRationalContext(context, minimum, maximum, randomInteger(minimum, maximum), config.roles)};
    }
}
