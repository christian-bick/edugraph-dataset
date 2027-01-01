import {Area, Scope} from 'edugraph-ts';

export const relations = [
    [[Area.Line], 'line'],
    [[Area.LineSegment, Area.MeasuringLength], 'segment'],
    [[Area.Line, Area.ParallelismRelation], 'dilation-lines'],
    [[Area.LineSegment, Area.MeasuringLength, Area.ProportionalScaling], 'dilation-segments'],
    [[Area.Angle], 'angle'],
    [[Area.ParallelismRelation], 'parallel'],
    [[Area.CongruenceRelation, Scope.TwoDimensional], 'congruence'],
    [[Area.CongruenceRelation, Area.GeometricTransformations, Scope.TwoDimensional], 'congruence-decision'],
    [[Area.GeometricTransformations, Scope.TwoDimensional], 'coordinates'],
    [[Area.OrderedCoordinatePair, Scope.TwoDimensional], 'coordinates'],
    [[Scope.TwoDimensional], 'coordinates'],
    [[Area.FunctionCorrespondence, Area.FunctionDomain, Area.FunctionCodomain, Scope.TwoDimensional], 'coordinates'],
    [[Area.Point, Area.Angle, Area.Circle], 'coordinates'],
    [[Area.PerpendicularityRelation, Area.LineSegment], 'coordinates'],
    [[Area.ParallelismRelation, Area.LineSegment], 'coordinates'],
    [[Area.SimilarityRelation, Scope.TwoDimensional], 'similarity'],
    [[Area.SymmetryRelation], 'symmetry']
] as const;
export const motionKinds = [
    [[], 'concealed'],
    [[Area.Rotation], ['rotation']],
    [[Area.Reflection], ['reflection']],
    [[Area.Translation], ['translation']],
    [[Area.Rotation, Area.Reflection, Area.Translation], ['rotation', 'reflection', 'translation']],
    [[Area.Dilation], ['dilation']],
    [[Area.Dilation, Area.Rotation], ['dilation', 'rotation']],
    [[Area.Dilation, Area.Reflection], ['dilation', 'reflection']],
    [[Area.Dilation, Area.Translation], ['dilation', 'translation']],
    [[Area.Dilation, Area.Rotation, Area.Reflection, Area.Translation], ['dilation', 'rotation', 'reflection', 'translation']]
] as const;
export const relationLabels = [...new Set(relations.flatMap(([labels]) => [...labels]))];
export const motionLabels = [Area.Rotation, Area.Reflection, Area.Translation, Area.Dilation] as const;
