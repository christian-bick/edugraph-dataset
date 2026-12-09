import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../../lib/resolvers.ts';
import type {ConfigFromSchema} from '../../../../types/schema.ts';
import type {ViewSpec} from '../../../../types/view-spec.ts';

const methods = [[Scope.DirectProof, 'direct'], [Scope.ProofByContradiction, 'contradiction']] as const;
const operationClaims = [Area.OperationClosure, Area.NumberOperationResultTypes] as const;
export const NumberOperationResultProofViewSchema = {
    method: [methods.map(([label]) => label), selectExactLabelMap(methods)]
} as const;
export type NumberOperationResultProofViewConfig = ConfigFromSchema<typeof NumberOperationResultProofViewSchema>;

export const spec: ViewSpec = {
    viewId: 'number-operation-result-proof',
    generalLabels: [Ability.DeductiveReasoning, Ability.TextualArticulation],
    compatibility: [{
        id: 'requested-operation-proof',
        dependencies: operationClaims.map(label => ({scope: 'target' as const, label})),
        predicate: labels => operationClaims.some(label => labels.has('target', label))
    }, {
        id: 'proof-method-for-operand-classes',
        dependencies: [
            {scope: 'generator', label: Area.OperationClosure},
            {scope: 'generator', label: Area.NumberOperationResultTypes},
            {scope: 'view', label: Scope.DirectProof},
            {scope: 'view', label: Scope.ProofByContradiction}
        ],
        predicate: labels => (labels.exact('generator', Area.OperationClosure) && labels.exact('view', Scope.DirectProof))
            || (labels.exact('generator', Area.NumberOperationResultTypes) && labels.exact('view', Scope.ProofByContradiction))
    }]
};
