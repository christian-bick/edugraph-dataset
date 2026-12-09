import {Area, Scope} from 'edugraph-ts';
import {defineImplementationPackage} from '../../lib/dataset-permutation-builder.ts';

export const euclideanConstructionDrawingImplementation = defineImplementationPackage({
    id: 'euclidean-construction-drawing',
    description: 'Produce exact Euclidean constructions and retain the evidence of the permitted operations.',
    generators: [
        {module: 'euclidean-construction-relations', strategy: 'new'}
    ],
    views: [
        {module: 'euclidean-construction-drawing', strategy: 'new'}
    ]
});

export const euclideanTheoremProofsImplementation = defineImplementationPackage({
    id: 'euclidean-theorem-proofs',
    description: 'Write direct proofs from the hypotheses of Euclidean angle, triangle and quadrilateral theorems.',
    generators: [
        {module: 'plane-angle-theorem-relations', strategy: 'expand'},
        {module: 'euclidean-theorem-relations', strategy: 'new'}
    ],
    views: [
        {module: 'euclidean-theorem-proof', strategy: 'new'}
    ]
});

export const straightedgeAndCompassMethods = [
    [Area.StraightedgeAndCompassConstruction, Scope.Compass, Scope.Straightedge],
    [Area.StraightedgeAndCompassConstruction, Scope.DigitalGeometryTool]
];
