import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {generateWithLabels} from '../../../lib/utils.ts';
import {RepeatedChanceRunsGenerator} from './generator.ts';

it.each([
    [[Area.SamplingSimulation, Area.MonteCarloEstimation, Scope.SimulationEvidence], 'simulation'],
    [[Area.LawOfLargeNumbers, Area.RepeatedIndependentTrials, Scope.ObservedDataEvidence], 'observation']
] as const)('selects only the %s mathematical provenance profile', (labels, source) => {
    const result = generateWithLabels(new RepeatedChanceRunsGenerator(), [Area.RelativeFrequency, ...labels]);
    expect(result?.data.source).toBe(source);
    expect(new Set(result?.labels)).toEqual(new Set(labels));
});
