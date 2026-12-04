import {GeneratorValidationError} from '../../lib/errors.ts';
import type {AlgebraCovariationBackbone, CovariationDependencyProof, CovariationOriginProof} from '../../types/problems.ts';
import {affineCoefficientArithmetic} from './algebra-affine-helpers.ts';
import {isAlgebraCovariationBackbone} from '../../types/problem-guards/algebra-covariation-backbone.ts';
import {covariationInputNodeIds, covariationSourceFacts, covariationCoefficients} from '../../types/problem-guards/algebra-covariation.ts';
import {withAlgebraValidation} from './algebra-validation.ts';


const fail = (): never => {throw new GeneratorValidationError('algebra-covariation', 'Expected a complete coherent affine covariation backbone.');};

/** Designate the two quantities using complete ORIGINAL syntax/domain/axis incidences. */
export const buildCovariationDependencyProof = withAlgebraValidation('algebra-covariation', (backbone: AlgebraCovariationBackbone): CovariationDependencyProof => {
    if (!isAlgebraCovariationBackbone(backbone)) return fail();
    return {kind: 'designated-quantity-dependency',
        inputIncidence: {quantityId: backbone.input.quantityId, symbolId: backbone.input.symbolId, domainQuantityId: backbone.input.quantityId,
            occurrenceNodeIds: covariationInputNodeIds(backbone), horizontalQuantityId: backbone.graph.horizontalQuantityId},
        outputIncidence: {quantityId: backbone.output.quantityId, symbolId: backbone.output.symbolId, domainQuantityId: backbone.output.quantityId,
            isolatedLeftSymbolId: backbone.equation.outputSymbolId, rightRootNodeId: backbone.equation.right.id,
            verticalQuantityId: backbone.graph.verticalQuantityId},
        lawExpressionId: backbone.lawProof.rhsExpression.expressionId,
        endpointInputValues: [backbone.domainImage.atMinimumInput.input, backbone.domainImage.atMaximumInput.input]};
});

/** Construct exact source-fact/coefficient/unit links, rather than a modeling flag. */
export const buildCovariationOriginProof = withAlgebraValidation('algebra-covariation', (backbone: AlgebraCovariationBackbone): CovariationOriginProof => {
    if (!isAlgebraCovariationBackbone(backbone)) return fail();
    const facts = covariationSourceFacts(backbone), form = covariationCoefficients(backbone);
    const expressionId = backbone.lawProof.rhsExpression.expressionId, rootNodeId = backbone.equation.right.id;
    return {kind: 'quantitative-origin',
        quantitySymbols: [
            {quantityId: backbone.input.quantityId, symbolId: backbone.input.symbolId, domainQuantityId: backbone.input.quantityId},
            {quantityId: backbone.output.quantityId, symbolId: backbone.output.symbolId, domainQuantityId: backbone.output.quantityId}
        ],
        rateLink: {source: facts.rateSource, expressionId, rootNodeId, inputSymbolId: backbone.input.symbolId,
            equality: affineCoefficientArithmetic('subtraction', facts.rate, form.slope)},
        initialLink: {source: facts.initialSource, expressionId, rootNodeId,
            equality: affineCoefficientArithmetic('subtraction', facts.initial, form.intercept)},
        unitRelations: [
            {operation: 'multiplication', first: backbone.context.rateUnit, second: backbone.input.unit, result: backbone.output.unit},
            {operation: 'addition', first: backbone.context.initialUnit, second: backbone.output.unit, result: backbone.output.unit}
        ]};
});
