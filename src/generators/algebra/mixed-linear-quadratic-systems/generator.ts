import {validateConfigFields} from '../../../lib/errors.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {MixedSystemProblem} from '../../../types/problems.ts';
import {coordinateCircle, coordinateParabola} from '../../../types/problem-guards/coordinate-conic.ts';
import {mixedSystemEvidence} from '../../../types/problem-guards/mixed-linear-quadratic-system.ts';
import {parametricLine} from '../../../types/problem-guards/plane-equation-locus.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {MixedLinearQuadraticSystemsGeneratorSchema, type MixedLinearQuadraticSystemsGeneratorConfig} from './spec.ts';

function draw() {
    const family = pick(['circle','circle','parabola','parabola','standard-example'] as const);
    if (family === 'standard-example') return mixedSystemEvidence(parametricLine('x',-3,0),coordinateCircle({x:0,y:0},3),9);
    const center = {x:randomInteger(-2,2),y:randomInteger(-2,2)};
    const free = pick(['x','y'] as const), other = free === 'x' ? 'y' : 'x';
    const m = pick([-1,0,1]), direction = pick([-1,1]);
    if (family === 'circle') {
        const status = pick(['secant','tangent','disjoint'] as const), t = randomInteger(1,2);
        // A displacement of (1+m²)t in the dependent coordinate gives distance √(1+m²)t from the center to the line.
        const radiusSquared = (1+m*m)*t*t;
        const offset = status === 'secant' ? 0 : direction*((1+m*m)*t+(status === 'disjoint' ? 1 : 0));
        return mixedSystemEvidence(parametricLine(free,m,center[other]-m*center[free]+offset),coordinateCircle(center,radiusSquared),9);
    }
    const parabola = coordinateParabola(center,free === 'x' ? 'vertical' : 'horizontal',direction);
    if (pick([false,false,false,true])) {
        const fixed = center[free]+pick([-2,-1,1,2]);
        return mixedSystemEvidence(parametricLine(other,0,fixed),parabola,9);
    }
    // Completing the square after substitution gives (t−h−2pm)² = 4 delta.
    const delta = pick([-1,0,1,2]);
    const offset = direction*(delta-m*m);
    return mixedSystemEvidence(parametricLine(free,m,center[other]-m*center[free]+offset),parabola,9);
}
export class MixedLinearQuadraticSystemsGenerator implements ProblemGenerator<MixedSystemProblem,MixedLinearQuadraticSystemsGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = MixedLinearQuadraticSystemsGeneratorSchema;
    generate(config: MixedLinearQuadraticSystemsGeneratorConfig): ProblemStub<MixedSystemProblem> {
        validateConfigFields('mixed-linear-quadratic-systems',config,[]);
        return {data:draw()};
    }
}
