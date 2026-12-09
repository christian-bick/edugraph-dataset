import type {SpatialSectionProblem} from '../../../../types/problems.ts';
import {validateProblemData} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {FaceOnSection, SpatialSliceDiagram} from './diagram.tsx';

function planeDescription(d: SpatialSectionProblem) {
    if (d.solid.kind === 'sphere') {
        const central = d.plane.origin.every(x => x === 0);
        return (
            'The ' +
            d.orientation +
            ' plane ' +
            (central ? 'passes through the center.' : 'passes through the interior on one side of the center.')
        );
    }
    if (d.orientation === 'horizontal')
        return 'The cutting plane is parallel to the base and strictly between the base and top.';
    if (d.orientation === 'vertical') {
        if (d.solid.kind === 'cone')
            return 'The cutting plane contains the axis and passes through the vertex and the center of the base.';
        if (d.solid.kind === 'cylinder')
            return 'The cutting plane contains the axis and passes through the centers of both bases.';
        return 'The vertical plane crosses two lateral faces and both triangular bases. It contains no vertex of the prism.';
    }
    return d.solid.kind === 'cylinder'
        ? 'The plane tilts across the curved side and misses both circular bases.'
        : 'The oblique plane contains the midpoints of four edges. The other two edges are opposite and perpendicular to one another.';
}
function explanation(d: SpatialSectionProblem) {
    switch (d.solid.kind) {
        case 'triangular-prism':
            return d.orientation === 'horizontal'
                ? 'A plane parallel to the base cuts the three vertical edges at the same height. Its three sides form a triangle congruent to either base.'
                : 'The two parallel bases give equal parallel segments. The two vertical sides joining their endpoints are perpendicular to the bases, making four right angles.';
        case 'triangular-pyramid':
            return d.orientation === 'horizontal'
                ? 'A slice parallel to the triangular base meets the three edges to the vertex at the same fraction of their lengths. Its three sides are parallel to those of the base, so the section is a similar triangle.'
                : 'Each section edge joins two midpoints in a triangular face, so it is parallel to the third edge of that face. The section has two pairs of parallel sides in the directions of the two perpendicular opposite edges, giving four right angles.';
        case 'cylinder':
            return d.orientation === 'horizontal'
                ? 'The plane is perpendicular to the cylinder axis. Its boundary points all lie one cylinder radius from the axis in that plane.'
                : d.orientation === 'vertical'
                  ? 'The plane cuts a diameter in each base. Two parallel vertical segments join their endpoints at right angles, forming a rectangle.'
                  : 'View the cylinder from above. Its circular boundary lifts onto the cutting plane. Distances along the steepest direction in the plane are stretched by a constant factor, while distances across that slope keep their original scale. The full boundary is an ellipse with unequal axes.';
        case 'cone':
            return d.orientation === 'horizontal'
                ? 'Every point on the boundary lies the same distance from the axis at this height, so the section is circular. Its radius is smaller than the base radius.'
                : `The cut through the axis contains a base diameter of ${2 * d.solid.radius} units and two equally long straight segments from its endpoints to the vertex. These bound an isosceles triangle of height ${d.solid.height} units.`;
        case 'sphere':
            return 'Drop a perpendicular from the sphere center to the plane. The perpendicular distance is fixed. Each boundary point is one sphere radius from the center, so the Pythagorean theorem gives the same in-plane distance from the foot to every boundary point.';
    }
}
export function SpatialSectionTask({data, answer}: {data: SpatialSectionProblem; answer: boolean}) {
    validateProblemData('spatial-section-description', data, ['solid', 'section', 'plane', 'orientation']);
    const name = {
        'triangular-prism': 'right triangular prism',
        'triangular-pyramid': 'triangular pyramid',
        cone: 'right circular cone',
        cylinder: 'right circular cylinder',
        sphere: 'solid sphere'
    }[data.solid.kind];
    return (
        <ExerciseCard title="Identify the plane section">
            <p>
                The shaded plane cuts a {name}{data.solid.kind === 'cone' && ` of radius ${data.solid.radius} units and height ${data.solid.height} units`}. {planeDescription(data)}
            </p>
            <SpatialSliceDiagram data={data} reveal={answer} />
            <p>
                Imagine looking straight at the cut surface. Name its two-dimensional shape and describe the features that
                establish your answer.
            </p>
            {answer && (
                <WorkedAnswer>
                    <p>
                        <b>Face-on section: {data.section.shape}.</b> {explanation(data)}
                    </p>
                    <FaceOnSection data={data} />
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
