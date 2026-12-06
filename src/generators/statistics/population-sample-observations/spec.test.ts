import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {getAcceptedGeneratorProblemTypes, getGeneratorProblemType, getViewToProblemTypeMap} from '../../../lib/type-parser.ts';
import {spec} from './spec.ts';

it('declares the procedure and only the payload accepted by its view', () => {
    expect(spec.generalLabels).toEqual([Area.StatisticalSample, Area.StatisticalPopulation]);
    expect(getGeneratorProblemType(spec.generatorId)).toBe('SamplePopulationObservationProblem');
    expect(getAcceptedGeneratorProblemTypes(getViewToProblemTypeMap()['sample-population-explanation']!)).toEqual(['SamplePopulationObservationProblem']);
});
