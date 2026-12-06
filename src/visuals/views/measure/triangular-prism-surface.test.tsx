import {Ability, Area} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {JoinedPrismMeasuresGenerator} from '../../../generators/measurement/joined-prism-measures/generator.ts';
import {JoinedPrismMeasuresGeneratorSchema, spec as joined} from '../../../generators/measurement/joined-prism-measures/spec.ts';
import {RightPrismMeasuresGenerator} from '../../../generators/measurement/right-prism-measures/generator.ts';
import {RightPrismMeasuresGeneratorSchema, spec as right} from '../../../generators/measurement/right-prism-measures/spec.ts';
import {makePolyhedralNetCatalogInput} from '../../../generators/shape/polyhedral-net-catalog.ts';
import {buildPolyhedralNetProblem} from '../../../generators/shape/polyhedral-net-helpers.ts';
import {PolyhedralNetsGenerator} from '../../../generators/shape/polyhedral-nets/generator.ts';
import {PolyhedralNetsGeneratorSchema, spec as nets} from '../../../generators/shape/polyhedral-nets/spec.ts';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import type {ViewRenderPayload} from '../../../types/ml-engine.ts';
import {affineScalar} from '../../../types/problem-guards/algebra-affine.ts';
import {triangularPrismSurfaceEvidence} from '../../../types/problem-guards/triangular-prism-surface.ts';
import {spec as plainView} from './composite-surface-area/spec.ts';
import {CompositeSurfaceAreaCore} from './composite-surface-area/view.tsx';
import {spec as storyView} from './composite-surface-area-story/spec.ts';
import {CompositeSurfaceAreaStoryCore} from './composite-surface-area-story/view.tsx';
import {TriangularPrismSurfaceArea} from './triangular-prism-surface-view.tsx';

const catalog = (step: number, mathematicalRelation: 'surface-additivity' | 'boundary-incidence' = 'surface-additivity') =>
    buildPolyhedralNetProblem(makePolyhedralNetCatalogInput({shape: 'triangular-prism',
        scale: affineScalar(BigInt(step), 4n), lengthUnit: 'centimeters', mathematicalRelation}));

export function triangularSurfaceMarkup(step: number, story: boolean, isSolutionView: boolean): string {
    const evidence = triangularPrismSurfaceEvidence(catalog(step));
    if (!evidence) throw Error('A triangular prism surface fixture needs exact face measures.');
    return renderToStaticMarkup(<TriangularPrismSurfaceArea evidence={evidence} story={story} isSolutionView={isSolutionView} />);
}

describe('triangular prism exterior surfaces', () => {
    it('uses the exact stored measured faces and total across all 24 catalog scales', () => {
        for (let step = 1; step <= 24; step++) {
            const data = catalog(step);
            const evidence = triangularPrismSurfaceEvidence(data);
            expect(evidence?.ends).toHaveLength(2);
            expect(evidence?.sides).toHaveLength(3);
            expect(evidence?.length).toEqual(affineScalar(BigInt(step), 2n));
            expect(evidence?.slant).toEqual(affineScalar(BigInt(5 * step), 4n));
            expect(data.surfaceArea).toEqual(affineScalar(BigInt(36 * step * step), 16n));
        }
        expect(triangularPrismSurfaceEvidence(catalog(4, 'boundary-incidence'))).toBeUndefined();
        const data = catalog(4);
        expect(triangularPrismSurfaceEvidence({...data, surfaceAdditivity: data.surfaceAdditivity.slice(1)})).toBeUndefined();
        expect(triangularPrismSurfaceEvidence({...data, solidKind: 'rectangular-prism'})).toBeUndefined();
    });

    it('keeps the necessary dimension in the story and isolates exactly five measured faces in solution', () => {
        const plain = triangularSurfaceMarkup(4, false, false);
        const story = triangularSurfaceMarkup(4, true, false);
        const solved = triangularSurfaceMarkup(4, true, true);
        for (const question of [plain, story]) {
            expect(question).toContain('right-prism-solid');
            expect(question).toContain('right-prism-measured-base');
            expect(question).not.toContain('right-prism-lateral-face');
            expect(question).not.toContain('right-prism-exact-answer');
            expect(question).not.toContain('net-planar-diagram');
        }
        expect(plain).toContain('>2 cm</text>');
        expect(story).not.toContain('>2 cm</text>');
        expect(story).toContain('>Prism length</text>');
        expect(story).toContain('triangular end faces are 2 cm apart');
        expect(solved.match(/data-role="right-prism-end-face"/g)).toHaveLength(2);
        expect(solved.match(/data-role="right-prism-lateral-face"/g)).toHaveLength(3);
        expect(solved).toContain('<strong>36 cm²</strong>');
    });

    it('matches each of the eight surfaces to one mathematical provider and the matching story/plain leaf', () => {
        const targets = [...implementationTodos, ...activeTargets].filter(target =>
            target.id.split('~')[0] === '7.G.B.6-measure-exterior-surface-area');
        expect(targets).toHaveLength(8);
        const providers = [
            [nets, PolyhedralNetsGeneratorSchema, new PolyhedralNetsGenerator(), 'polyhedral-net-relations'],
            [right, RightPrismMeasuresGeneratorSchema, new RightPrismMeasuresGenerator(), 'right-prism-measures'],
            [joined, JoinedPrismMeasuresGeneratorSchema, new JoinedPrismMeasuresGenerator(), 'joined-prism-measures']
        ] as const;
        let matched = 0;
        for (const target of targets) for (const [producer, schema, generator, kind] of providers) {
            for (const [view, story] of [[plainView, false], [storyView, true]] as const) {
                const expected = target.labels.includes(Area.Trapezoid) ? right.generatorId
                    : target.labels.includes(Area.Triangle) ? nets.generatorId : joined.generatorId;
                const plan = planCompatibility({
                    identity: {targetId: target.id, generatorId: producer.generatorId, viewId: view.viewId},
                    targetLabels: target.labels, generatorLabels: producer.generalLabels, viewLabels: view.generalLabels,
                    generatorRules: producer.compatibility, viewRules: view.compatibility,
                    fields: normalizeSchemaChoices(schema, target.labels, 'generator')
                });
                expect(plan.supported, target.id + ' ' + producer.generatorId + ' ' + view.viewId)
                    .toBe(expected === producer.generatorId && target.labels.includes(Ability.TextualReception) === story);
                if (!plan.supported) continue;
                const draw = generatePlannedDraw({generator, viewSchema: {}, plan: plan.plan,
                    sampleKey: target.id + '#' + producer.generatorId + '#' + view.viewId + '#train#question#inst:0', seed: 8, attempt: 1});
                expect(draw.stub?.data).toMatchObject({kind});
                expect(draw.labels).toEqual(finalizeAnnotationLabels(target.labels));
                if (kind === 'polyhedral-net-relations') expect(triangularPrismSurfaceEvidence(draw.stub?.data)).toBeDefined();
                const problem = draw.stub as ViewRenderPayload<'composite-surface-area'>['problem'];
                const payload = {problem, targetLabels: target.labels, viewId: view.viewId, seed: 8, isSolutionView: true};
                const core = story ? <CompositeSurfaceAreaStoryCore payload={payload} /> : <CompositeSurfaceAreaCore payload={payload} />;
                expect(renderToStaticMarkup(core)).toContain('surface area');
                matched++;
            }
        }
        expect(matched).toBe(8);
    });
});
