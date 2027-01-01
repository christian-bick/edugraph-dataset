import {Area} from 'edugraph-ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';

export const spec: GeneratorSpec = {generatorId: 'reported-risk-graphics', generalLabels: [Area.ProbabilityEvent]};
export const ReportedRiskGraphicsGeneratorSchema = {} as const;
export type ReportedRiskGraphicsGeneratorConfig = ConfigFromSchema<typeof ReportedRiskGraphicsGeneratorSchema>;
