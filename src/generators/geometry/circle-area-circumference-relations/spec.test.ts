import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {getAcceptedGeneratorProblemTypes, getGeneratorProblemType, getViewToProblemTypeMap} from '../../../lib/type-parser.ts';
import {spec} from './spec.ts';

it('owns both metric relations and exposes only the coupled circle contract to the derivation leaf', () => {
    expect(spec.generalLabels).toEqual([Area.Circle, Area.Pi, Area.Equation, Area.AreaCalculation, Area.CircumferenceCalculation]);
    expect(getGeneratorProblemType(spec.generatorId)).toBe('CircleAreaCircumferenceProblem');
    const viewType = getViewToProblemTypeMap()['circle-area-circumference-derivation']!;
    expect(getAcceptedGeneratorProblemTypes(viewType)).toEqual(['CircleAreaCircumferenceProblem']);
});
