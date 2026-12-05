import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';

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

export const compoundChanceProfiles = [
    [[...count, fixed, single], 'count-dice'],
    [[...count, one, combined], 'count-card'],
    [[...enumerate, fixed], 'enumerate-fixed'],
    [[...enumerate, stopped], 'enumerate-stopped'],
    [[...identify, fixed, combined], 'identify-dice'],
    [[...identify, one, combined], 'identify-card'],
    [[...design, Scope.JointTrialOutcome], 'design-open'],
    [[...design, fixed, combined], 'design-fixed'],
    [[...design, stopped, single], 'design-stopped'],
    [[...design, one, combined], 'design-card'],
    [[...estimate, fixed, combined], 'estimate-fixed'],
    [[...estimate, stopped, single], 'estimate-stopped'],
    [[...estimate, one, combined], 'estimate-card']
] as const;

const variants = compoundChanceProfiles.map(([labels]) => labels);
export const CompoundChanceGeneratorSchema = {
    profile: [[...new Set(variants.flat())], selectExactLabelSetMap(compoundChanceProfiles), variants]
} as const;
export type CompoundChanceGeneratorConfig = ConfigFromSchema<typeof CompoundChanceGeneratorSchema>;

export const spec: GeneratorSpec = {generatorId: 'compound-chance', generalLabels: []};
