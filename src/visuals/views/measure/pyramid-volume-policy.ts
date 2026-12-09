import {Area} from 'edugraph-ts';
import type {ViewCompatibilityRule} from '../../../types/compatibility.ts';

export const pyramidFormulaEvidence: ViewCompatibilityRule = {
    id: 'preserve-pyramid-volume-evidence',
    dependencies: [{scope: 'generator', label: Area.Pyramid}, {scope: 'target', label: Area.Pyramid}],
    predicate: context => !context.exact('generator', Area.Pyramid) || context.exact('target', Area.Pyramid)
};
