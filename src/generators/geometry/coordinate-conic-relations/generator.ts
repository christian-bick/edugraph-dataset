import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {CoordinateConicEquation} from '../../../types/coordinate-conic-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CoordinateConicRelationsProblem} from '../../../types/problems.ts';
import {completeCircle, coordinateCircle, coordinateFocalConic, coordinateParabola} from '../../../types/problem-guards/coordinate-conic.ts';
import {pick, randomInteger} from '../../ratio/helpers.ts';
import {CoordinateConicRelationsGeneratorSchema, type CoordinateConicRelationsGeneratorConfig} from './spec.ts';

export class CoordinateConicRelationsGenerator implements ProblemGenerator<CoordinateConicRelationsProblem, CoordinateConicRelationsGeneratorConfig> {
    type = 'shape' as const;
    schema = CoordinateConicRelationsGeneratorSchema;
    generate(config: CoordinateConicRelationsGeneratorConfig): ProblemStub<CoordinateConicRelationsProblem> {
        validateConfigFields('coordinate-conic-relations',config,['relation']);
        const {relation} = config;
        if (relation !== 'circle-distance' && relation !== 'completed-circle' && relation !== 'parabola' && relation !== 'ellipse' && relation !== 'hyperbola') {
            throw new GeneratorValidationError('coordinate-conic-relations','Select a circle, parabola, ellipse or hyperbola relation.');
        }
        const signed = () => pick([-4,-3,-2,-1,1,2,3,4]);
        const circle = coordinateCircle({x:signed(),y:signed()},pick([2,3,4,5,7,9,13,16,25]));
        const recovery = completeCircle(circle,pick([-3,-2,1,2,3]));
        let derivation: CoordinateConicEquation;
        if (relation === 'circle-distance' || relation === 'completed-circle') derivation = circle;
        else {
            const center = {x:randomInteger(-3,3),y:randomInteger(-3,3)}, axis = pick(['horizontal','vertical'] as const);
            if (relation === 'parabola') derivation = coordinateParabola(center,axis,pick([-3,-2,-1,1,2,3]));
            else {
                const short = randomInteger(1,4), long = short + randomInteger(1,3);
                derivation = coordinateFocalConic(relation,center,axis,relation === 'ellipse' ? long : short,relation === 'ellipse' ? short : long);
            }
        }
        return {data:{derivation,recovery}};
    }
}
