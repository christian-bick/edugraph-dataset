import {Area, Scope} from 'edugraph-ts';
import {selectWeightedLabelSetMap} from '../../../lib/weighted-profiles.ts';
import type {GeneratorSpec} from '../../../types/generator-spec.ts';
import type {ConfigFromSchema} from '../../../types/schema.ts';
import {operandWidthLabels} from '../../operand-width-labels.ts';
import {measurementDivision, measurementProfiles} from '../operation-profiles.ts';
import {dimensionRelationCaseCount, dimensionRelationFrameAt, dimensionRelationRangeProfiles} from './numeric-domain.ts';

const operations = [[Area.Multiplication, 'multiplication'], [Area.Division, 'division']] as const;
export const dimensionProfiles = operations.flatMap(([label, operation]) =>
    dimensionRelationRangeProfiles.flatMap(({labels, range}) => {
        const count = dimensionRelationCaseCount(operation, range);
        const indices = Array.from({length: count}, (_, index) => index);
        // Keep the original operation/range mass and condition on the displayed,
        // reduced coefficients. Cancellation never changes the numerical roles.
        const groups = measurementProfiles(indices, index => {
            const {leftValue: a, rightValue: b} = dimensionRelationFrameAt(operation, range, index);
            const widths = a.denominator === 1 && b.denominator === 1
                ? operandWidthLabels([a.numerator, b.numerator]) : [];
            return [label, ...labels, ...widths, ...(operation === 'division' ? measurementDivision(a, b) : [])];
        });
        return groups.map(group => ({...group, range, operation, weight: group.rows.length / count}));
    }));

export const spec: GeneratorSpec = {
    generatorId: 'unit-dimension-relations',
    generalLabels: [Area.UnitDimensionality, Scope.RationalNumbers, Scope.TwoOperands]
};

const choices = dimensionProfiles.map(group => group.labels);
export const UnitDimensionRelationsGeneratorSchema = {
    profile: [[...new Set(choices.flat())], selectWeightedLabelSetMap(dimensionProfiles.map((group, index) =>
        [group.labels, index, group.weight] as const)), choices]
} as const;
export type UnitDimensionRelationsGeneratorConfig = ConfigFromSchema<typeof UnitDimensionRelationsGeneratorSchema>;
