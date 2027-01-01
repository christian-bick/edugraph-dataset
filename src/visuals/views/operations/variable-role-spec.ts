import {Area} from 'edugraph-ts';
import type {ViewCompatibilityRule} from '../../../types/compatibility.ts';

const variableRoles = [Area.UnknownVariable, Area.GeneralizedVariable, Area.VaryingVariable];

export const requestedVariableRole: ViewCompatibilityRule = {
    id: 'explicit-variable-role',
    dependencies: variableRoles.map(label => ({scope: 'target' as const, label})),
    predicate: labels => variableRoles.some(label => labels.exact('target', label))
};
