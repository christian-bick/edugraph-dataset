import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {getAcceptedGeneratorProblemTypes, getGeneratorProblemType, getViewToProblemTypeMap} from '../../../lib/type-parser.ts';
import {spec} from './spec.ts';

it('declares the mathematical capabilities of its dedicated view', () => {
    expect(spec.generalLabels).toEqual([Area.QualitativeBivariateAssociation]);
    expect(getGeneratorProblemType(spec.generatorId)).toBe('QualitativeBivariateMeasurementProblem');
    const viewType = getViewToProblemTypeMap()['scatter-plot-association-interpretation']!;
    expect(getAcceptedGeneratorProblemTypes(viewType)).toEqual(['QualitativeBivariateMeasurementProblem']);
});
