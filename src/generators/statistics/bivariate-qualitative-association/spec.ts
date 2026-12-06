import {Area} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

export const spec: GeneratorSpec = {
    generatorId: 'bivariate-qualitative-association',
    generalLabels: [Area.QualitativeBivariateAssociation]
};

export const BivariateQualitativeAssociationGeneratorSchema = {} as const;
export type BivariateQualitativeAssociationGeneratorConfig = ConfigFromSchema<typeof BivariateQualitativeAssociationGeneratorSchema>;
