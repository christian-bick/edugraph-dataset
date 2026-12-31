import type {ViewCompatibilityRule} from './compatibility.ts';
import type {ConfigFromSchema, ConfigSchema} from './schema.ts';
import type {DeepReadonly, ModuleSpec, AnyModuleSpec} from './module-spec.ts';
import type {ViewTypeMap} from './problems.ts';

export interface ViewSpec<TSchema extends ConfigSchema = ConfigSchema, TView extends keyof ViewTypeMap = never>
    extends ModuleSpec<TSchema> {
    viewId: [TView] extends [never] ? string : TView;
    /** Pure semantic constraints; generator parameter names and payloads are unavailable. */
    compatibility?: readonly ViewCompatibilityRule[];
    /** Refine a selected VisualNumbers drawing when the actual collection fills a multirow rectangle. */
    formsNumberArray?(data: DeepReadonly<ViewTypeMap[TView]>, config: DeepReadonly<Required<ConfigFromSchema<TSchema>>>): boolean;
}

/** Heterogeneous metadata boundary; authored ViewSpec remains schema-typed. */
export type AnyViewSpec = Omit<ViewSpec, 'inferredLabels' | 'formsNumberArray'> & AnyModuleSpec & {
    formsNumberArray?(data: any, config: any): boolean;
};
