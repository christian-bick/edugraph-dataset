import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder from '../../lib/dataset-permutation-builder.ts';

export const drawObliqueProjection = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Scope.ObliqueDrawing, Ability.SpatialGeneration, Ability.VisualArticulation])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid]]);

export const readObliqueDrawing = () => new DatasetPermutationBuilder()
    .addLabels([Scope.ThreeDimensional, Scope.ObliqueDrawing, Area.ShapeNaming, Ability.SpatialInterpretation, Ability.ConceptClassification])
    .applyLabelVariants([[Area.Prism], [Area.Pyramid]]);
