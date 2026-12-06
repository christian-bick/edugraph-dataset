import {Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';

const forms = [
    [Scope.GraphicalAlgebraicRepresentation, 'graph'],
    [Scope.SymbolicAlgebraicRepresentation, 'equation'],
    [Scope.TabularAlgebraicRepresentation, 'table'],
    [Scope.VerbalAlgebraicRepresentation, 'description']
] as const;

export type Representation = typeof forms[number][1];
export type FormPair = readonly [Representation, Representation];

const pairs = forms.flatMap(([label, form], index) => forms.slice(index + 1)
    .map(([otherLabel, otherForm]) => [[label, otherLabel], [form, otherForm]] as const));

export const pairedRepresentations = [forms.map(([label]) => label), selectExactLabelSetMap(pairs),
    pairs.map(([labels]) => labels)] as const;
