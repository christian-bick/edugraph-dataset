import {Area, Scope} from 'edugraph-ts';
import {hasLabel, selectExactLabelMap, selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {createCanonicalNumericRange} from '../../../lib/canonical-numeric-range.ts';
import {GeneratorSpec} from '../../../types/generator-spec.ts';
import {ConfigFromSchema, withLabelChoices} from '../../../types/schema.ts';

const multiplicationChoices = [[], [Area.Multiplication, Scope.TwoOperands]];
// Recognition supplies two fraction values, but no required operation. The existing
// multiplication profile supplies the binary calculation used by scaling views.
const resolveMultiplication = withLabelChoices(selectExactLabelSetMap([
    [multiplicationChoices[0]!, false], [multiplicationChoices[1]!, true]
] as const), {kind: 'alternatives', alternatives: multiplicationChoices});

export const spec: GeneratorSpec = {
    generatorId: 'fraction-equivalence',
    generalLabels: [
        Area.FractionEquivalence,
        Scope.Equal,
        Scope.EqualShares,
        Scope.ProperFractions,
        Scope.NumbersWithoutNegatives
    ]
};

export const FractionEquivalenceGeneratorSchema = {
    usesMultiplication: [[Area.Multiplication, Scope.TwoOperands], resolveMultiplication, multiplicationChoices],
    usesProportionalScaling: [[Area.ProportionalScaling], hasLabel(Area.ProportionalScaling)],
    range: [[Scope.NumbersSmaller5, Scope.NumbersSmaller10], selectExactLabelMap([
        [Scope.NumbersSmaller5, createCanonicalNumericRange(5)],
        [Scope.NumbersSmaller10, createCanonicalNumericRange(10)]
    ])]
} as const;

export type FractionEquivalenceGeneratorConfig = ConfigFromSchema<
    typeof FractionEquivalenceGeneratorSchema
>;
