import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {GeometryPrimitivesGenerator} from '../../../../generators/geometry/geometry-primitives/generator.ts';
import {GEOMETRY_PRIMITIVE_LABELS} from '../../../../generators/geometry/geometry-primitives/spec.ts';
import {setSeed} from '../../../../lib/random.ts';
import {buildGeometryPrimitivesDrawingPresentation} from '../geometry-primitives-drawing/helpers.ts';
import {buildGeometryPrimitivesIdentificationPresentation} from '../geometry-primitives-identification/helpers.ts';
import {isCompletedPrimitiveScene, isValidPrimitiveGuide} from '../primitive-validation.ts';
import {EuclideanDefinitionWritingTask} from './view.tsx';

const generator = new GeometryPrimitivesGenerator();
it.each([['angle-rays', 'radians'], ['circle-locus', 'circumference'], ['perpendicular-incidence', '90°'],
    ['coplanar-lines', 'no common plane'], ['segment-endpoints', 'both endpoints']] as const)(
    'supports the %s definition and both elementary projections', (primitive, evidence) => {
        for (const seed of [2, 31, 70]) {
            setSeed(seed);
            const data = generator.generate({primitive})!.data;
            const question = renderToStaticMarkup(<EuclideanDefinitionWritingTask data={data} answer={false}/>);
            const answer = renderToStaticMarkup(<EuclideanDefinitionWritingTask data={data} answer/>);
            expect(question).not.toContain('Worked answer');
            expect(answer).toContain(evidence);
            const drawing = buildGeometryPrimitivesDrawingPresentation(data, data.primitiveKind !== 'circle');
            const recognition = buildGeometryPrimitivesIdentificationPresentation(data, seed);
            expect(isValidPrimitiveGuide(data.primitiveKind, drawing!.guideScene)).toBe(true);
            expect(isCompletedPrimitiveScene(data.primitiveKind, drawing!.solutionScene)).toBe(true);
            const target = recognition!.candidates.find(candidate => candidate.id === recognition!.correctCandidateId)!;
            expect(target.kind).toBe(data.primitiveKind);
            expect(isCompletedPrimitiveScene(target.kind, target.scene)).toBe(true);
        }
    });

it.each(GEOMETRY_PRIMITIVE_LABELS)('also supports the single-primitive payload for %s', primitive => {
    const data = generator.generate({primitive})!.data;
    expect(renderToStaticMarkup(<EuclideanDefinitionWritingTask data={data} answer/>)).toContain('Worked answer');
});
