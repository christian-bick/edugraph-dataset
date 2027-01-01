import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/highschool-a-rei.ts';
import {spec as esa} from '../../../spec/kmk/secondary-esa.ts';
import {spec as msa} from '../../../spec/kmk/secondary-msa.ts';
import {isExactLinearIntersection} from '../../../types/problem-guards/equation-method.ts';
import {isExactQuadraticIntersection} from '../../../types/problem-guards/quadratic-function-intersections.ts';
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

it('resolves both exact affine profiles independently of the presentation tool', () => {
    const targets = [...esa, ...msa].filter(({id}) => id.includes('-solve-by-trials~') || id.includes('-solve-graphically~'));
    expect(targets).toHaveLength(8);
    for (const {id, labels} of targets) {
        const generatorLabels = labels.filter(label => schema.profile[0].includes(label));
        expect(schema.profile[1](generatorLabels)).toBe(id.includes('-solve-by-trials~') ? 'exact-trials' : 'exact-graph');
        expect(isExactLinearIntersection(generateWithLabels(new FunctionIntersectionsGenerator(), labels)?.data)).toBe(true);
    }
});


it('resolves both exact quadratic profiles independently of the presentation tool', () => {
    const sources = ['KMK.MSA22.im.h9r-trial-quadratic', 'KMK.MSA22.im.h9r-plot-quadratic'];
    const targets = msa.filter(({id}) => sources.some(source => id.startsWith(`${source}~`)));
    expect(targets).toHaveLength(4);
    for (const {id, labels} of targets) {
        const generatorLabels = labels.filter(label => schema.profile[0].includes(label));
        expect(schema.profile[1](generatorLabels)).toBe(id.includes('-trial-quadratic~') ? 'exact-quadratic-trials' : 'exact-quadratic-graph');
        expect(isExactQuadraticIntersection(generateWithLabels(new FunctionIntersectionsGenerator(), labels)?.data)).toBe(true);
    }
});
