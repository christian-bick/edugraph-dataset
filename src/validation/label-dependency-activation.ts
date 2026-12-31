import {Area} from 'edugraph-ts/generated';
import {divisionAreas} from './label-dependencies.ts';
import {labelDependencySelections as select} from './label-dependency-selections.ts';
import {labelLenses} from './label-lenses.ts';
import type {DependencyRelationInput, LabelDependencyActivation} from '../types/label-dependencies.ts';

const algebraAlternatives: readonly {inputs: readonly DependencyRelationInput[]}[] = [
    {inputs: [{selection: {root: Area.AlgebraicExpression}, source: 'areas'}]},
    {inputs: [{selection: {root: Area.Algebra}, source: 'areas', ignore: [Area.Arithmetic]}]}
];

const fromArea = (root: string): DependencyRelationInput => ({selection: {root}, source: 'areas'});
const fromLabels = (selection: DependencyRelationInput['selection']): DependencyRelationInput =>
    ({selection, source: 'annotations'});
const extrema = ['smallestOperandDigits', 'largestOperandDigits'] as const;
const symbolicDivision = divisionAreas.map(root => ({inputs: [fromArea(Area.AlgebraicExpression), fromArea(root)]}));

/** Applicability, explicit incompatibilities and rollout gates; none of these add annotations. */
export const labelDependencyActivation = {
    version: 1,
    context: {
        allAreasWithin: [Area.Arithmetic, Area.IntuitiveMathematics, Area.FormalMathematics],
        anyAreasWithin: [Area.Arithmetic, Area.IntuitiveMathematics]
    },
    conflicts: labelLenses.conflicts.map(({lensId, ...rule}) => ({...rule, facet: lensId})),
    exemptions: [
        {id: 'LD-ALGEBRA-POLARITY-01', alternatives: algebraAlternatives, facets: ['sign', 'zero']},
        {id: 'LD-ALGEBRA-RANGE-01', alternatives: [...algebraAlternatives,
            {inputs: [{selection: {root: Area.Variable}, source: 'areas'}]}], facets: ['range']},
        {id: 'LD-ADVANCED-RANGE-01', facets: ['range'], alternatives: [
            ...[select.scientific, select.irrational, select.complex].map(form => ({inputs: [fromLabels(form)]})),
            {inputs: [fromArea(Area.ExponentLaws)]}
        ]},
        {id: 'LD-SYMBOLIC-WIDTH-01', facets: extrema, alternatives: [{inputs: [fromArea(Area.AlgebraicExpression)]}]},
        {id: 'LD-NONINTEGER-EXTREMA-01', effect: 'scoring', facets: extrema,
            alternatives: [select.decimal, select.fraction, select.complex].map(form =>
                ({inputs: [fromLabels(select.operandCount), fromLabels(form)]}))},
        {id: 'LD-SCIENTIFIC-DIVISION-01', effect: 'coverage', facets: ['dividendType', 'divisorType'],
            alternatives: [{inputs: [fromLabels(select.scientific)]}]},
        {id: 'LD-SYMBOLIC-DIVISION-01', facets: ['dividendType', 'divisorType'], alternatives: symbolicDivision},
        {id: 'LD-SYMBOLIC-ROLE-WIDTH-01', effect: 'scoring', facets: ['dividendDigits', 'divisorDigits'],
            alternatives: symbolicDivision},
        {id: 'LD-NONINTEGER-DIVIDEND-01', effect: 'scoring', facets: ['dividendDigits'],
            alternatives: [{inputs: [fromLabels(select.nonIntegerDividend)]}]},
        {id: 'LD-NONINTEGER-DIVISOR-01', effect: 'scoring', facets: ['divisorDigits'],
            alternatives: [{inputs: [fromLabels(select.nonIntegerDivisor)]}]}
    ],
    reportOnlyFacets: [],
    // Static selection omissions are advisory; finalized samples enforce completeness.
    reportOnlyCompletenessKinds: ['selection']
} as const satisfies LabelDependencyActivation;
