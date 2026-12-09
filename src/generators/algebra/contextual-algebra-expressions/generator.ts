import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {ContextualQuantityExpression, ExpressionPartRole, ExpressionPartScenario} from '../../../types/contextual-algebra-expression-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ContextualExpressionPartProblem} from '../../../types/problems.ts';
import {contextualPart, contextualSymbols, isContextualExpressionPart} from '../../../types/problem-guards/contextual-expression-part.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {binary, group, number, q, variable} from '../algebra-equivalence-draw.ts';
import {ContextualAlgebraExpressionsGeneratorSchema, type ContextualAlgebraExpressionsGeneratorConfig} from './spec.ts';

/** Reuse the ordinary exact expression builders. The growth expression retains a symbolic period count. */
export function buildContextualExpressionPart(scene: ExpressionPartScenario, role: ExpressionPartRole): ContextualExpressionPartProblem {
    let expression: ContextualQuantityExpression;
    if ('rate' in scene) {
        const durationTerm = binary('duration-term', 'multiplication', number('rate', q(scene.rate)), variable('duration', 'x'));
        expression = {kind: 'ordinary', root: binary('total', 'addition', number('fixed', q(scene.fixed)), durationTerm)};
    } else if (scene.kind === 'savings' || scene.kind === 'culture') {
        const base = group('growth-base', binary('growth-factor', 'addition', number('one', q(1)), variable('period-rate', 'r')));
        expression = {kind: 'scaled-symbolic-power', id: 'total', scale: variable('outer', 'P'),
            power: {id: 'unit-factor', base, exponent: variable('periods', 'n')}};
    } else {
        const perUnit = group('unit-factor', binary('unit-sum', 'addition', variable('first-part', 'a'), variable('second-part', 'b')));
        expression = {kind: 'ordinary', root: binary('total', 'multiplication', variable('outer', 'q'), perUnit)};
    }
    const data = {scenario: scene, symbols: contextualSymbols(scene), expression, part: contextualPart(scene, role)};
    if (!isContextualExpressionPart(data)) throw new GeneratorValidationError('contextual-algebra-expressions', 'The expression and quantitative scenario must agree.');
    return data;
}

export class ContextualAlgebraExpressionsGenerator implements ProblemGenerator<ContextualExpressionPartProblem, ContextualAlgebraExpressionsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = ContextualAlgebraExpressionsGeneratorSchema;
    generate(config: ContextualAlgebraExpressionsGeneratorConfig): ProblemStub<ContextualExpressionPartProblem> {
        validateConfigFields('contextual-algebra-expressions', config, ['role']);
        const {role} = config;
        if (role === 'composite') {
            const kind = pick(['savings', 'culture', 'kits', 'assembly'] as const);
            const scale = kind === 'savings' || kind === 'culture' ? 100 : 1;
            const originalOuter = randomInteger(2, 15) * scale, revisedOuter = originalOuter + randomInteger(1, 8) * scale;
            return {data: buildContextualExpressionPart({kind, originalOuter, revisedOuter}, role)};
        }
        if (role !== 'term' && role !== 'factor' && role !== 'coefficient') {
            throw new GeneratorValidationError('contextual-algebra-expressions', 'Choose a term, factor, coefficient or complete composite part.');
        }
        return {data: buildContextualExpressionPart({kind: pick(['hourly-rental', 'tank-fill'] as const),
            fixed: randomInteger(5, 28), rate: randomInteger(2, 9)}, role)};
    }
}
