import {validateConfigFields} from '../../../lib/errors.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {AffineProportionalityCandidateProblem, CovariationTableRow, ProportionRatioCheck} from '../../../types/problems.ts';
import {divideAffineScalars} from '../algebra-affine-helpers.ts';
import {drawCovariationBackbone} from '../algebra-covariation-draw.ts';
import {AffineProportionalityCandidatesGeneratorSchema, type AffineProportionalityCandidatesGeneratorConfig} from './spec.ts';

const ratioCheck = ({rowId, value}: CovariationTableRow): ProportionRatioCheck =>
    ({rowId, ratio: divideAffineScalars(value.output, value.input)});

export class AffineProportionalityCandidatesGenerator implements
    ProblemGenerator<AffineProportionalityCandidateProblem, AffineProportionalityCandidatesGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = AffineProportionalityCandidatesGeneratorSchema;

    generate(config: AffineProportionalityCandidatesGeneratorConfig): ProblemStub<AffineProportionalityCandidateProblem> {
        validateConfigFields('affine-proportionality-candidates', config, []);
        const backbone = drawCovariationBackbone('classification');
        return {data: {...backbone, selectedRelations: [], proportionClassification: {
            kind: backbone.equation.intercept.numerator === 0 ? 'constant-ratio' : 'different-ratios',
            ratioChecks: [ratioCheck(backbone.table[1]), ratioCheck(backbone.table[2]!)]
        }}};
    }
}
