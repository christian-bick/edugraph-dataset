import {Ability, Area} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {generateWithLabels, labelSetHash} from '../../../lib/utils.ts';
import {GeometryPrimitivesGenerator} from './generator.ts';
import {spec} from './spec.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {implementationTodos, spec as highSchool} from '../../../spec/ccss/highschool-g-co.ts';
import {spec as gradeFour} from '../../../spec/ccss/grade-04.ts';
import {spec as definitions} from '../../../visuals/views/geometry/euclidean-definition-writing/spec.ts';
import {GeometryPrimitivesDrawingViewSchema as drawingSchema, spec as drawing} from '../../../visuals/views/geometry/geometry-primitives-drawing/spec.ts';
import {spec as identification} from '../../../visuals/views/geometry/geometry-primitives-identification/spec.ts';

const CASES = [
    [Area.Point, 'point', 'd8b76cfe', '4f4d3f70', false],
    [Area.Line, 'line', 'e4e086f9', '0a150bf4', true],
    [Area.LineSegment, 'line-segment', 'a779de96', '80af2927', true],
    [Area.Ray, 'ray', '34df630d', 'ad4b594a', true],
    [Area.RightAngle, 'right-angle', '0bccf16e', '0800aa71', true],
    [Area.AcuteAngle, 'acute-angle', 'bb9e0ae2', '16bafa93', true],
    [Area.ObtuseAngle, 'obtuse-angle', 'e1a725f0', 'b359f251', true],
    [Area.PerpendicularityRelation, 'perpendicular-lines', 'b8fa2b57', 'e9178e52', true],
    [Area.ParallelismRelation, 'parallel-lines', '3b658e7b', 'ce415298', true]
] as const;

describe('GeometryPrimitivesGenerator spec integration', () => {
    it('isolates all five definition bundles from the eighteen unchanged elementary profiles', () => {
        const generator = new GeometryPrimitivesGenerator();
        const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema: generator.schema, spec};
        const elementary = gradeFour.filter(t => t.id.startsWith('4.G.A.1-'));
        const high = [...implementationTodos, ...highSchool].filter(t => t.id.startsWith('G-CO.A.1-'));
        expect(elementary).toHaveLength(18);
        expect(high).toHaveLength(5);
        for (const target of [...elementary, ...high]) for (const view of [drawing, identification, definitions]) {
            const schema = view === drawing ? drawingSchema : {};
            const result = planModelCompatibility(target, model, {viewId: view.viewId, generalLabels: view.generalLabels, schema, spec: view});
            expect(result.supported, target.id + '/' + view.viewId).toBe(view === (high.includes(target) ? definitions
                : target.id.includes('draw-geometric') ? drawing : identification));
            if (!result.supported) continue;
            const sampleKey = [target.id, spec.generatorId, view.viewId, 'train', 'question', 'inst:0'].join('#');
            for (const seed of [17, 119, 300]) {
                const draw = generatePlannedDraw({generator, generatorSpec: spec, viewSchema: schema, viewSpec: view,
                    plan: result.plan, sampleKey, seed, attempt: 1});
                expect(draw.stub).toBeTruthy();
                expect(assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: view.viewId, kind: 'sample',
                    labels: draw.labels, resolvedAreas: draw.resolvedAreas}).failures).toEqual([]);
                if (high.includes(target)) expect(target.id).toContain('-define-' + draw.stub!.data.definition.kind);
                else {
                    const kind = CASES.find(([label]) => target.labels.includes(label))![1];
                    expect(draw.stub!.data).toEqual({primitiveKind: kind});
                }
            }
        }
    });
    it('declares no invariant competency labels', () => {
        expect(spec.generalLabels).toEqual([]);
    });

    it.each(CASES)('resolves corrected drawing target for %s', (
        subject,
        kind,
        expectedDrawHash,
        _expectedIdentifyHash,
        usesLinearDrawing
    ) => {
        const labels = [
            ...(usesLinearDrawing ? [Area.LinearDrawing] : []),
            subject,
            Ability.VisualArticulation
        ];
        expect(labelSetHash(labels)).toBe(expectedDrawHash);
        const stub = generateWithLabels(new GeometryPrimitivesGenerator(), labels);
        expect(stub).not.toBeNull();
        expect(stub!.data.primitiveKind).toBe(kind);
        expect(stub!.labels).toEqual([subject]);
    });

    it.each(CASES)('resolves corrected identification target for %s', (
        subject,
        kind,
        _expectedDrawHash,
        expectedIdentifyHash
    ) => {
        const labels = [subject, Ability.VisualRecognition];
        expect(labelSetHash(labels)).toBe(expectedIdentifyHash);
        const stub = generateWithLabels(new GeometryPrimitivesGenerator(), labels);
        expect(stub).not.toBeNull();
        expect(stub!.data.primitiveKind).toBe(kind);
        expect(stub!.labels).toEqual([subject]);
    });
});
