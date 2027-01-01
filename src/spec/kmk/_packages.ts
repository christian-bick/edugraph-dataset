import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {defineImplementationPackage} from '../../lib/dataset-permutation-builder.ts';

// Keep the original package IDs when a later stage needs the same work.
export const measurementUnitChoice = defineImplementationPackage({
    id: 'measurement-unit-choice',
    description: 'Compare candidate units against the required precision or the need to reproduce a measurement.',
    generators: [{module: 'measurement-unit-contexts', strategy: 'new'}],
    views: [{module: 'measure-unit-choice', strategy: 'new'}]
});

export const contextualRounding = [{module: 'contextual-rounding', strategy: 'new'}] as const;

export const drawObliqueProjection = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Scope.ObliqueDrawing, Ability.SpatialGeneration, Ability.VisualArticulation])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid]]);

export const readObliqueDrawing = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Scope.ObliqueDrawing, Area.ShapeNaming, Ability.SpatialInterpretation, Ability.ConceptClassification])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid]]);
