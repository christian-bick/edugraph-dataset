import {validateConfigFields} from '../../../lib/errors.ts';
import type {IntegerPlanePoint} from '../../../types/equations-and-slope.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PlaneEquationLociProblem} from '../../../types/problems.ts';
import {coordinateCircle} from '../../../types/problem-guards/coordinate-conic.ts';
import {linePoint, locusTestPoint, parametricLine} from '../../../types/problem-guards/plane-equation-locus.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {PlaneEquationLociGeneratorSchema, type PlaneEquationLociGeneratorConfig} from './spec.ts';

function draw() {
    const extent = pick([5,6]), sign = pick([-1,1]);
    let equation: PlaneEquationLociProblem['equation'], points: IntegerPlanePoint[], outside: IntegerPlanePoint;
    if (pick([true,false])) {
        const r = randomInteger(2,4), center = {x:sign*(extent-1),y:randomInteger(-1,1)};
        equation = coordinateCircle(center,r*r);
        points = [{x:center.x,y:center.y+r},{x:center.x,y:center.y-r},center];
        outside = {x:center.x+sign*r,y:center.y};
    } else {
        const free = pick(['x','y'] as const), slope = pick([-1,0,1]), intercept = randomInteger(-2,2);
        equation = parametricLine(free,slope,intercept);
        const off = linePoint(equation,0);
        points = [linePoint(equation,-2),linePoint(equation,2),
            {x:off.x+(free === 'y' ? sign : 0),y:off.y+(free === 'x' ? sign : 0)}];
        outside = linePoint(equation,sign*(extent+2));
    }
    const shift = randomInteger(0,points.length-1);
    return {equation,extent,candidates:[...points.slice(shift),...points.slice(0,shift)].map(p => locusTestPoint(equation,p)),
        beyondWindow:locusTestPoint(equation,outside)};
}
export class PlaneEquationLociGenerator implements ProblemGenerator<PlaneEquationLociProblem,PlaneEquationLociGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = PlaneEquationLociGeneratorSchema;
    generate(config: PlaneEquationLociGeneratorConfig): ProblemStub<PlaneEquationLociProblem> {
        validateConfigFields('plane-equation-loci',config,[]);
        return {data:draw()};
    }
}
