import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {QualitativeBivariateMeasurementProblem} from '../../../types/problems.ts';
import {drawQualitativeAssociation} from './draw.ts';
import {BivariateQualitativeAssociationGeneratorSchema, type BivariateQualitativeAssociationGeneratorConfig} from './spec.ts';

export class BivariateQualitativeAssociationGenerator implements ProblemGenerator<QualitativeBivariateMeasurementProblem, BivariateQualitativeAssociationGeneratorConfig> {
    type: AbstractProblem['type'] = 'statistics';
    schema = BivariateQualitativeAssociationGeneratorSchema;

    generate(): ProblemStub<QualitativeBivariateMeasurementProblem> {
        return {data: drawQualitativeAssociation()};
    }
}
