import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../lib/resolvers.ts';

const count = [Area.ClassicalProbability, Area.ProbabilityEvent] as const;
const enumerate = [Area.SampleSpace, Area.ExhaustiveEnumeration] as const;
const identify = [Area.ProbabilityEvent, Area.SubsetIdentification] as const;
const design = [Area.ProbabilityModel, Area.SamplingSimulation] as const;
const estimate = [Area.SamplingSimulation, Area.RelativeFrequency, Area.MonteCarloEstimation, Scope.SimulationEvidence] as const;
const fixed = Scope.FixedLengthJointTrial;
const stopped = Scope.OutcomeDependentStoppingTrial;
const one = Scope.SingleObservationTrial;
const single = Scope.SingleEventCondition;
const combined = Scope.CombinedEventConditions;

export const compoundProbabilityProfiles = [
    [[...count, fixed, single], 'count-dice'],
    [[...count, one, combined], 'count-card']
] as const;
export const compoundEnumerationProfiles = [
    [[...enumerate, fixed], 'enumerate-fixed'],
    [[...enumerate, stopped], 'enumerate-stopped']
] as const;
export const compoundIdentificationProfiles = [
    [[...identify, fixed, combined], 'identify-dice'],
    [[...identify, one, combined], 'identify-card']
] as const;
export const compoundDesignProfiles = [
    [[...design, Scope.JointTrialOutcome], 'design-open'],
    [[...design, fixed, combined], 'design-fixed'],
    [[...design, stopped, single], 'design-stopped'],
    [[...design, one, combined], 'design-card']
] as const;
export const compoundEstimateProfiles = [
    [[...estimate, fixed, combined], 'estimate-fixed'],
    [[...estimate, stopped, single], 'estimate-stopped'],
    [[...estimate, one, combined], 'estimate-card']
] as const;

export function compoundProfileSchema<const Mappings extends readonly (readonly [readonly string[], string])[]>(profiles: Mappings) {
    const variants = profiles.map(([labels]) => labels);
    return {profile: [[...new Set(variants.flat())], selectExactLabelSetMap(profiles), variants]} as const;
}
