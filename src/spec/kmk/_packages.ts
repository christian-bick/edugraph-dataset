import {defineImplementationPackage, defineOntologyPackage} from '../../lib/dataset-permutation-builder.ts';

// Keep the original package IDs when a later stage needs the same work.
export const primarySurveyPlanning = defineImplementationPackage({
    id: 'primary-survey-planning',
    description: 'Connect a question that admits varied answers to a sampling and recording plan.',
    generators: [{module: 'statistical-questions', strategy: 'expand'}],
    views: [{module: 'simple-survey-plan', strategy: 'new'}]
});

export const primaryObservationRecords = defineImplementationPackage({
    id: 'primary-observation-records',
    description: 'Present a sequence of observations or trials with enough information to record each event.',
    generators: [{module: 'observation-records', strategy: 'new'}],
    views: [{module: 'observation-log', strategy: 'new'}]
});

export const everydayMeasureBenchmarks = defineOntologyPackage({
    id: 'everyday-measure-benchmarks',
    description: 'Relate a familiar object or event to a typical magnitude or to a standard unit.',
    changes: [{dimension: 'Area', entities: ['MeasurementBenchmark']}]
});

export const measurementUnitChoice = defineOntologyPackage({
    id: 'measurement-unit-choice',
    description: 'Choose a repeatable unit and an appropriate scale for a given measuring purpose.',
    changes: [
        {dimension: 'Area', entities: ['MeasurementUnitSelection']},
        {dimension: 'Scope', entities: ['NonstandardUnit', 'StandardUnit']}
    ]
});
