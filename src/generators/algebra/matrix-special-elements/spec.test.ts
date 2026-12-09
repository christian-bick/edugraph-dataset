import {Ability, Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig, findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {MatrixSpecialElementExplainViewSchema as viewSchema, spec as viewSpec} from '../../../visuals/views/operations/matrix-special-element-explain/spec.ts';
import {MatrixSpecialElementsGeneratorSchema as schema, spec} from './spec.ts';

const generator = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
const view = {viewId: viewSpec.viewId, generalLabels: viewSpec.generalLabels, schema: viewSchema, spec: viewSpec};
it.each([
    {labels: [Area.MatrixOperationIdentities,Area.ZeroMatrix,Area.IdentityElement,Ability.Interpretation], role: 'zero-addition'},
    {labels: [Area.ZeroMatrix,Area.RowColumnProduct,Ability.Interpretation], role: 'zero-product'},
    {labels: [Area.MatrixOperationIdentities,Area.IdentityMatrix,Area.IdentityElement,Ability.Interpretation], role: 'multiplicative-identity'}
])('resolves the mathematical role $role for the explanation', ({labels, role}) => {
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(extractConfig(schema, labels).config.role).toBe(role);
    expect(planModelCompatibility({id:role,labels},generator,view).supported).toBe(true);
});
it('keeps a general row-column calculation and a determinant inference outside the explanation', () => {
    for (const labels of [[Area.RowColumnProduct,Ability.ProcedureExecution],[Area.MatrixDeterminant,Area.MatrixInverse,Ability.LogicalInference]]) {
        expect(planModelCompatibility({id:'other',labels},generator,view).supported).toBe(false);
    }
});
