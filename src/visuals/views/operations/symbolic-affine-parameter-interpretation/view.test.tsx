import {Area} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {SignedAffineQuantityGenerator} from '../../../../generators/algebra/signed-affine-quantity/generator.ts';
import {spec as producer} from '../../../../generators/algebra/signed-affine-quantity/spec.ts';
import {planModelCompatibility} from '../../../../lib/model-compatibility.ts';
import {assessLabelDependencyCoverage} from '../../../../lib/label-dependency-coverage.ts';
import {generatePlannedDraw} from '../../../../lib/planned-generation.ts';
import {setSeed} from '../../../../lib/random.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {spec as grade8} from '../../../../spec/ccss/grade-08.ts';
import {spec as hs, implementationTodos} from '../../../../spec/ccss/highschool-f-le.ts';
import {spec, SymbolicAffineParameterInterpretationViewSchema as schema} from './spec.ts';
import {SymbolicAffineParameterInterpretationCore} from './view.tsx';
const generator = new SignedAffineQuantityGenerator(),
    viewId = 'symbolic-affine-parameter-interpretation';
it.each(['signed-model', 'signed-parameters'] as const)(
    'renders the signed parameters, initial value and physical units for every %s draw',
    relations => {
        const directions = new Set();
        for (let i = 0; i < 60; i++) {
            setSeed(i);
            const {data} = generator.generate({relations, valueAtZero: i % 2 === 0});
            if (i % 2 === 0) expect(data.parameterWitness.first.x).toBe(1);
            const payload: ViewRenderPayload<typeof viewId> = {
                seed: 0,
                viewId,
                problem: {type: 'arithmetic', labels: [], data},
                targetLabels: [],
                isSolutionView: false
            };
            const q = renderToStaticMarkup(<SymbolicAffineParameterInterpretationCore payload={payload} />);
            const s = renderToStaticMarkup(
                <SymbolicAffineParameterInterpretationCore payload={{...payload, isSolutionView: true}} />
            );
            expect(q).toContain(String(data.relation.slope).replace('-', '−') + ' · x');
            expect(q).toContain('0 ≤ x ≤');
            expect(q).not.toContain('Worked answer');
            expect(q).not.toContain('<table');
            expect(q).not.toContain('<svg');
            expect(s).toContain(data.output.name.toLowerCase());
            expect(s).toContain(data.output.unit + ' per ');
            expect(s).toContain('At x = 0');
            expect(s).toContain(
                'initial ' +
                    data.output.name.toLowerCase() +
                    ' is ' +
                    String(data.relation.intercept).replace('-', '−') +
                    ' ' +
                    data.output.unit
            );
            directions.add(data.relation.direction);
        }
        expect(directions).toEqual(new Set(['constant', 'increasing', 'decreasing']));
    }
);
it('matches only the symbolic contextual affine permutation and emits the output at input zero', () => {
    let count = 0;
    for (const target of [...hs, ...implementationTodos, ...grade8]) {
        const result = planModelCompatibility(
            target,
            {
                generatorId: producer.generatorId,
                generalLabels: producer.generalLabels,
                schema: generator.schema,
                spec: producer
            },
            {viewId, generalLabels: spec.generalLabels, schema, spec}
        );
        expect(result.supported, target.id).toBe(
            target.id.startsWith('F-LE.B.5-interpret-model-parameters') &&
                target.labels.includes(Area.AffineExpressionDependence)
        );
        if (!result.supported) continue;
        const draw = generatePlannedDraw({
            generator,
            generatorSpec: producer,
            viewSchema: schema,
            viewSpec: spec,
            plan: result.plan,
            sampleKey: [target.id, producer.generatorId, viewId, 'train', 'question', 'inst:0'].join('#'),
            attempt: 1,
            seed: 53
        });
        expect(draw.labels).toContain(Area.FunctionValueAtZero);
        expect(
            assessLabelDependencyCoverage({
                generatorId: producer.generatorId,
                viewId,
                kind: 'sample',
                labels: draw.labels,
                resolvedAreas: draw.resolvedAreas
            }).failures
        ).toEqual([]);
        count++;
    }
    expect(count).toBe(1);
});
