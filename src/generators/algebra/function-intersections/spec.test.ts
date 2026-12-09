import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-a-rei.ts';
import {FunctionEqualityApproximationViewSchema as viewSchema} from '../../../visuals/views/operations/function-equality-approximation/spec.ts';
import {FunctionIntersectionsGenerator} from './generator.ts';
import {FunctionIntersectionsGeneratorSchema as schema} from './spec.ts';

it('resolves both generator roles and each requested approximation representation', () => {
    const targets = [...implementationTodos, ...activeTargets].filter(t => t.id.startsWith('A-REI.D.11-'));
    expect(targets).toHaveLength(4);
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(findSchemaFallbackContractIssues(viewSchema)).toEqual([]);
    for (const {id, labels} of targets) {
        expect(generateWithLabels(new FunctionIntersectionsGenerator(), labels)?.data.roots.length).toBeGreaterThan(0);
        const generatorLabels = labels.filter(label => schema.profile[0].includes(label));
        expect(schema.profile[1](generatorLabels)).toBe(id.includes('explain-intersection') ? 'correspondence' : 'approximation');
        if (labels.includes(Area.NumericApproximation)) {
            const representation = labels.includes(Scope.CartesianCoordinateSystem) ? 'graph' : labels.includes(Scope.TabularAlgebraicRepresentation) ? 'table' : 'successive';
            const shown = labels.filter(label => viewSchema.representation[0].includes(label));
            expect(viewSchema.representation[1](shown)).toBe(representation);
        }
    }
});
