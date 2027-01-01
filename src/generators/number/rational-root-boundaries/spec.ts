import {Area, Scope} from 'edugraph-ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {targetLabelRule} from '../../compatibility-rules.ts';

const claims = [Area.OperationClosure, Area.NumberSystemRelations, Area.Root, Scope.IrrationalNumbers];
export const spec: GeneratorSpec = {
    generatorId: 'rational-root-boundaries',
    generalLabels: claims,
    compatibility: [targetLabelRule('explicit-square-root-closure', [Area.Root, Area.OperationClosure],
        has => has(Area.Root) && has(Area.OperationClosure))]
};
export const RationalRootBoundariesGeneratorSchema = {} as const;
export type RationalRootBoundariesGeneratorConfig = ConfigFromSchema<typeof RationalRootBoundariesGeneratorSchema>;
