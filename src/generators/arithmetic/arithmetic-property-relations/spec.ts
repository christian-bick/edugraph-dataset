import {Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import {registerStaticResolver} from '../../../lib/static-resolvers.ts';
import {canonicalRangeLabelChoices, canonicalRangeLabels} from '../../../lib/canonical-range-labels.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import {type ConfigFromSchema, exactResolver, withLabelChoices} from '../../../types/schema.ts';
import {generatorLabelRule} from '../../compatibility-rules.ts';
import {arithmeticTripleLabels} from '../arithmetic-triple-schema.ts';
import {canonicalTripleFields, canonicalTripleDomainRule, canonicalTripleWidthRule, resolveCanonicalTripleRange} from '../canonical-triple-schema.ts';

const laws = [Area.CommutativeLaw, Area.AssociativeLaw, Area.DistributiveLaw] as const;

// SPEC-12: the range labels identify one canonical interval. The operation, law and
// operand flags only test feasibility of that interval, never sample a triple.
// Register this owner's function only, leaving the shared resolver unchanged.
const resolvePropertyRange = registerStaticResolver(withLabelChoices(
    exactResolver((labels: string[]) => resolveCanonicalTripleRange(labels)),
    resolveCanonicalTripleRange.labelChoices!
));

export const spec: GeneratorSpec<typeof ArithmeticPropertyRelationsGeneratorSchema> = {
    generatorId: 'arithmetic-property-relations',
    generalLabels: arithmeticTripleLabels,
    // Three factors of at least 10 would give a product of at least 1,000. This follows
    // from the operation and bound together. Keep the existing width choices for sums
    // and distribution without introducing a new factor profile or changing sampling.
    inferredLabels: [{
        produces: [Scope.SingleDigitSmallestOperand],
        infer: config => config.operation === Area.Multiplication && !config.useDistributiveLaw
            && config.range && config.range.max < 1000 ? [Scope.SingleDigitSmallestOperand] : []
    }],
    compatibility: [
        canonicalTripleWidthRule,
        canonicalTripleDomainRule,
        generatorLabelRule('exactly-one-property-law', laws,
            selected => laws.filter(selected).length === 1),
        generatorLabelRule('property-operation', [Area.Addition, Area.Multiplication, ...laws], selected =>
            selected(Area.DistributiveLaw)
                ? selected(Area.Addition) && selected(Area.Multiplication)
                : selected(Area.Addition) !== selected(Area.Multiplication)),
        generatorLabelRule('property-value-profile', [
            Area.DistributiveLaw, Scope.NumbersWithZero, Scope.NumbersWithoutZero, Scope.MultiplesOf10
        ], selected => {
            if (selected(Scope.NumbersWithZero) && selected(Scope.NumbersWithoutZero)) return false;
            return !selected(Area.DistributiveLaw)
                || !selected(Scope.NumbersWithZero) && !selected(Scope.MultiplesOf10);
        })
    ]
};

export const ArithmeticPropertyRelationsGeneratorSchema = {
    ...canonicalTripleFields,
    operation: [
        [Area.Addition, Area.Multiplication],
        selectExactLabelSetMap([
            [[Area.Addition], Area.Addition],
            [[Area.Multiplication], Area.Multiplication],
            [[Area.Addition, Area.Multiplication], Area.Multiplication]
        ] as const)
    ],
    range: [canonicalRangeLabels, resolvePropertyRange, canonicalRangeLabelChoices()]
} as const;

export type ArithmeticPropertyRelationsGeneratorConfig = ConfigFromSchema<typeof ArithmeticPropertyRelationsGeneratorSchema>;
