import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig, findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-a-sse.ts';
import {AlgebraContextualPartInterpretationViewSchema as viewSchema, spec as view} from '../../../visuals/views/operations/algebra-contextual-part-interpretation/spec.ts';
import {ContextualAlgebraExpressionsGeneratorSchema as schema, spec} from './spec.ts';

it('keeps the four authored quantitative roles exact, including factor versus coefficient', () => {
    const generator = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
    const leaf = {viewId: view.viewId, generalLabels: view.generalLabels, schema: viewSchema, spec: view};
    const targets = [...activeTargets, ...implementationTodos].filter(t => t.id.startsWith('A-SSE.A.1'));
    expect(targets).toHaveLength(4);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    for (const t of targets) {
        expect(planModelCompatibility(t, generator, leaf).supported).toBe(true);
        const role = t.labels.includes(Area.Coefficient) ? 'coefficient' : t.labels.includes(Area.Factor) ? 'factor'
            : t.labels.includes(Area.Term) ? 'term' : 'composite';
        expect(extractConfig(schema, t.labels).config.role).toBe(role);
        for (const label of [Ability.TextualReception, Ability.Interpretation, Scope.VerbalAlgebraicRepresentation]) {
            expect(planModelCompatibility({id: 'missing-context', labels: t.labels.filter(v => v !== label)}, generator, leaf).supported).toBe(false);
        }
    }
});
