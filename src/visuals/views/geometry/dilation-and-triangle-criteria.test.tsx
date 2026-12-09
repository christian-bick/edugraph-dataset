import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {PlaneTransformationRelationsGenerator} from '../../../generators/geometry/plane-transformation-relations/generator.ts';
import criteria from '../../../generators/geometry/triangle-criteria-relations/generator.ts';
import {PlaneMotionExercise} from './plane-motion-exercises.tsx';
import {TriangleCriteriaTask} from './triangle-criteria-tasks.tsx';
it.each(['dilation-lines', 'dilation-segments'] as const)(
    'shows both %s trials with measured or plotted evidence',
    relation => {
        const data = new PlaneTransformationRelationsGenerator().generate({relation, motionKinds: ['dilation']})!.data;
        const q = renderToStaticMarkup(<PlaneMotionExercise data={data} answer={false} mode="experiment" />),
            s = renderToStaticMarkup(<PlaneMotionExercise data={data} answer mode="experiment" />);
        expect(q).toContain('Scale factor 0.5');
        expect(q).toContain('Scale factor 2');
        expect(q).toContain('O = (0, 0)');
        expect(s).toContain(relation === 'dilation-lines' ? 'different constants' : 'Image/original');
        expect(q).not.toContain(relation === 'dilation-lines' ? 'different constants' : 'Image/original');
    }
);
it.each([
    'sss-congruence',
    'sas-congruence',
    'asa-congruence',
    'aa-similarity',
    'sas-similarity',
    'sss-similarity'
] as const)('uses the same %s givens in both leaves', criterion => {
    const {data} = criteria.generate({criterion});
    for (const proof of [false, true]) {
        const q = renderToStaticMarkup(<TriangleCriteriaTask data={data} proof={proof} answer={false} />),
            s = renderToStaticMarkup(<TriangleCriteriaTask data={data} proof={proof} answer />);
        expect(q).toContain('cross at O');
        expect(q).not.toContain('Worked answer');
        expect(s).toContain(criterion.split('-')[0]!.toUpperCase());
        if (criterion.startsWith('sss')) {
            expect(q).toContain('PC');
            expect(q).toContain('PD');
            expect(q).not.toContain('OA = OC');
            expect(s).toContain('△CPD');
            expect(s).toContain(proof ? 'angle sum in △AOB' : '180° −');
        } else if (proof) {
            const goal = criterion === 'asa-congruence' ? 'O is the midpoint of AC'
                : criterion === 'aa-similarity' ? 'CD/AB = OC/OA' : 'AB ∥ CD';
            expect(q).toContain('prove ' + goal);
            expect(s).toContain(criterion === 'asa-congruence' ? 'Corresponding sides OA and OC are equal'
                : criterion === 'aa-similarity' ? 'common scale factor' : 'alternate interior angles');
        } else expect(s).toContain('CD =');
    }
});
