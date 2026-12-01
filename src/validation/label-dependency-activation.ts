import {Area} from 'edugraph-ts/generated';
import {labelLenses} from './label-lenses.ts';
import type {DependencyRelationInput, LabelDependencyActivation} from '../types/label-dependencies.ts';

const algebraAlternatives: readonly {inputs: readonly DependencyRelationInput[]}[] = [
    {inputs: [{selection: {root: Area.AlgebraicExpression}, source: 'areas'}]},
    {inputs: [{selection: {root: Area.Algebra}, source: 'areas', ignore: [Area.Arithmetic]}]}
];

/** Applicability, explicit incompatibilities and rollout gates; none of these add annotations. */
export const labelDependencyActivation = {
    version: 1,
    context: {
        allAreasWithin: [Area.Arithmetic, Area.IntuitiveMathematics, Area.FormalMathematics],
        anyAreasWithin: [Area.Arithmetic, Area.IntuitiveMathematics],
        requireArea: true
    },
    conflicts: labelLenses.conflicts.map(({lensId, ...rule}) => ({...rule, facet: lensId})),
    exclusions: [],
    exemptions: [
        {id: 'LD-ALGEBRA-POLARITY-01', alternatives: algebraAlternatives, facets: ['sign', 'zero']},
        {id: 'LD-ALGEBRA-RANGE-01', alternatives: [...algebraAlternatives,
            {inputs: [{selection: {root: Area.Variable}, source: 'areas'}]}], facets: ['range']},
        {id: 'LD-SYMBOLIC-WIDTH-01', alternatives: [
            {inputs: [{selection: {root: Area.AlgebraicExpression}, source: 'areas'}]}
        ], facets: ['operandDigits']}
    ],
    reportOnlyFacets: ['range'],
    // Static selection omissions are advisory; finalized samples enforce completeness.
    reportOnlyCompletenessKinds: ['selection']
} as const satisfies LabelDependencyActivation;
