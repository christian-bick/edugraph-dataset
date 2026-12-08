import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    toImplementationTodos
} from '../../lib/dataset-permutation-builder.ts';
import type {
    BeyondScopeEntry,
    CompetencyTarget,
    ImplementationTodo,
    OntologyTodo,
    TargetEquivalence
} from '../../types/ml-engine.ts';

// Vector and Matrix Quantities (N-VM)

const recognizeVectorBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Vector,
    Ability.ConceptClassification
]);

const drawDirectedSegmentBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Vector,
    Ability.VisualArticulation
]);

const writeVectorSymbolsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.VectorNotation,
    Ability.Formalization
]);

const componentsFromEndpointsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.VectorComponents,
    Area.Subtraction,
    Ability.ProcedureExecution
]);

const solveVectorContextBuilder = new DatasetPermutationBuilder().addLabels([
    Area.AlgebraicModeling,
    Area.Vector,
    Ability.Formalization,
    Ability.ProcedureExecution
]);

const addHeadToTailBuilder = new DatasetPermutationBuilder().addLabels([
    Area.GeometricVectorCombination,
    Area.Translation,
    Ability.VisualArticulation
]);

const addParallelogramBuilder = new DatasetPermutationBuilder().addLabels([
    Area.GeometricVectorCombination,
    Area.Parallelogram,
    Ability.VisualArticulation
]);

const compareSumMagnitudesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.GeometricVectorCombination,
    Area.VectorMagnitude,
    Ability.ConceptGeneralization
]);

const addComponentsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.VectorComponents,
    Area.EntrywiseCombination,
    Area.Addition,
    Ability.ProcedureExecution
]);

const polarResultantBuilder = new DatasetPermutationBuilder().addLabels([
    Area.GeometricVectorCombination,
    Area.VectorMagnitude,
    Area.VectorDirection,
    Ability.ProcedureExecution
]);

const subtractAddInverseBuilder = new DatasetPermutationBuilder().addLabels([
    Area.GeometricVectorCombination,
    Area.InverseElement,
    Ability.ProcedureUnderstanding
]);

const drawVectorDifferenceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.GeometricVectorCombination,
    Area.Difference,
    Ability.VisualArticulation
]);

const subtractComponentsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.VectorComponents,
    Area.EntrywiseCombination,
    Area.Subtraction,
    Ability.ProcedureExecution
]);

const drawScaledVectorBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ScalarVectorMultiplication,
    Ability.VisualArticulation
]);

const scaleComponentsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ScalarVectorMultiplication,
    Area.VectorComponents,
    Ability.ProcedureExecution
]);

const computeScaledMagnitudeBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ScalarVectorMultiplication,
    Area.VectorMagnitude,
    Ability.ProcedureExecution
]);

const determineScaledDirectionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ScalarVectorMultiplication,
    Area.VectorDirection,
    Ability.ProcedureExecution
]);

const encodeDataMatrixBuilder = new DatasetPermutationBuilder().addLabels([
    Area.MatrixStructure,
    Area.MatrixNotation,
    Ability.Formalization
]).applyLabelVariants([
    [],
    [Area.AdjacencyMatrix]
]);

const manipulateDataMatrixBuilder = new DatasetPermutationBuilder().addLabels([
    Area.MatrixStructure,
    Area.MatrixNotation,
    Ability.ProcedureExecution
]);

const scaleMatrixBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ScalarMatrixMultiplication,
    Ability.ProcedureExecution
]);

const addMatricesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EntrywiseCombination,
    Area.MatrixConformability,
    Area.Addition,
    Ability.ProcedureExecution
]);

const subtractMatricesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.EntrywiseCombination,
    Area.MatrixConformability,
    Area.Subtraction,
    Ability.ProcedureExecution
]);

const multiplyMatricesBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RowColumnProduct,
    Area.MatrixConformability,
    Ability.ProcedureExecution
]);

const refuteCommutativityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RowColumnProduct,
    Area.OperationCommutativity,
    Scope.DisproofByCounterexample,
    Ability.DeductiveReasoning,
    Ability.TextualArticulation
]);

const applyAssociativityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.MatrixOperationIdentities,
    Area.OperationAssociativity,
    Ability.ProcedureUnderstanding
]);

const applyDistributivityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.MatrixOperationIdentities,
    Area.OperationDistributivity,
    Ability.ProcedureUnderstanding
]);

const zeroAdditionBuilder = new DatasetPermutationBuilder().addLabels([
    Area.MatrixOperationIdentities,
    Area.ZeroMatrix,
    Area.IdentityElement,
    Ability.Interpretation
]);

const zeroProductBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ZeroMatrix,
    Area.RowColumnProduct,
    Ability.Interpretation
]);

const multiplicativeIdentityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.MatrixOperationIdentities,
    Area.IdentityMatrix,
    Area.IdentityElement,
    Ability.Interpretation
]);

const determinantInvertibilityBuilder = new DatasetPermutationBuilder().addLabels([
    Area.MatrixDeterminant,
    Area.MatrixInverse,
    Ability.LogicalInference
]);

const applyMatrixColumnBuilder = new DatasetPermutationBuilder().addLabels([
    Area.RowColumnProduct,
    Area.MatrixConformability,
    Area.VectorComponents,
    Ability.ProcedureExecution
]);

const interpretVectorMapBuilder = new DatasetPermutationBuilder().addLabels([
    Area.MatrixRepresentationOfLinearMap,
    Area.FunctionCorrespondence,
    Area.VectorComponents,
    Ability.Interpretation
]);

const transformPlaneBuilder = new DatasetPermutationBuilder().addLabels([
    Area.MatrixRepresentationOfLinearMap,
    Area.FunctionCorrespondence,
    Scope.TwoDimensional,
    Scope.CartesianCoordinateSystem,
    Ability.VisualArticulation
]);

const interpretAreaFactorBuilder = new DatasetPermutationBuilder().addLabels([
    Area.DeterminantScaling,
    Area.MatrixDeterminant,
    Scope.TwoDimensional,
    Ability.Interpretation
]);

const vectorQuantitiesAndNotation = defineImplementationPackage({
    id: 'vector-quantities-and-notation',
    description:
        'Recognize quantities with magnitude and direction, draw and denote vectors, and find'
        + ' components from their endpoints.',
    generators: [{module: 'geometric-vector-quantities', strategy: 'new'}],
    views: [
        {module: 'vector-quantity-classify', strategy: 'new'},
        {module: 'vector-directed-segment-draw', strategy: 'new'},
        {module: 'vector-symbol-write', strategy: 'new'},
        {module: 'displacement-components-compute', strategy: 'new'}
    ]
});

const vectorQuantityModeling = defineImplementationPackage({
    id: 'vector-quantity-modeling',
    description:
        'Represent directed physical quantities by vectors and solve the resulting contextual problem.',
    generators: [{module: 'applied-vector-quantities', strategy: 'new'}],
    views: [{module: 'applied-vector-model-solve', strategy: 'new'}]
});

const geometricVectorCombinations = defineImplementationPackage({
    id: 'geometric-vector-combinations',
    description:
        'Construct vector sums and differences, explain their geometry, and recover resultant lengths'
        + ' and directions.',
    generators: [{module: 'geometric-vector-pair', strategy: 'new'}],
    views: [
        {module: 'vector-combination-draw', strategy: 'new'},
        {module: 'vector-sum-length-generalize', strategy: 'new'},
        {module: 'vector-polar-resultant-compute', strategy: 'new'},
        {module: 'vector-subtraction-inverse-explain', strategy: 'new'}
    ]
});

const entrywiseVectorArithmetic = defineImplementationPackage({
    id: 'entrywise-vector-arithmetic',
    description:
        'Add and subtract corresponding vector components in a common basis using the entrywise'
        + ' arithmetic family.',
    generators: [{module: 'matrix-entrywise-pair', strategy: 'new'}],
    views: [{module: 'matrix-entrywise-compute', strategy: 'new'}]
});

const vectorScalarAction = defineImplementationPackage({
    id: 'vector-scalar-action',
    description:
        'Represent scalar multiplication and determine how the multiplier changes a vector’s'
        + ' components, magnitude and direction.',
    generators: [{module: 'vector-scalar-multiple', strategy: 'new'}],
    views: [
        {module: 'scaled-vector-draw', strategy: 'new'},
        {module: 'scaled-vector-components', strategy: 'new'},
        {module: 'scaled-vector-magnitude', strategy: 'new'},
        {module: 'scaled-vector-direction', strategy: 'new'}
    ]
});

const matrixDataModels = defineImplementationPackage({
    id: 'matrix-data-models',
    description:
        'Encode indexed records or network connections in a matrix and use its entries to manipulate'
        + ' the represented data.',
    generators: [{module: 'matrix-indexed-data', strategy: 'new'}],
    views: [
        {module: 'matrix-data-encode', strategy: 'new'},
        {module: 'matrix-data-update', strategy: 'new'}
    ]
});

const scalarMatrixAction = defineImplementationPackage({
    id: 'scalar-matrix-action',
    description:
        'Scale all entries in a matrix and interpret the result in the given context.',
    generators: [{module: 'matrix-scalar-multiple', strategy: 'new'}],
    views: [{module: 'scaled-matrix-compute', strategy: 'new'}]
});

const matrixArithmetic = defineImplementationPackage({
    id: 'matrix-arithmetic',
    description:
        'Check conformability and compute matrix sums, differences and row-by-column products.',
    generators: [
        {module: 'matrix-entrywise-pair', strategy: 'new'},
        {module: 'matrix-product-pair', strategy: 'new'}
    ],
    views: [
        {module: 'matrix-entrywise-compute', strategy: 'new'},
        {module: 'matrix-product-compute', strategy: 'new'}
    ]
});

const matrixProductLaws = defineImplementationPackage({
    id: 'matrix-product-laws',
    description:
        'Explain associativity and distributivity of square matrix products and disprove universal'
        + ' commutativity by counterexample.',
    generators: [{module: 'matrix-product-laws', strategy: 'new'}],
    views: [
        {module: 'matrix-product-order-refute', strategy: 'new'},
        {module: 'matrix-product-law-explain', strategy: 'new'}
    ]
});

const matrixNeutralAndZeroRoles = defineImplementationPackage({
    id: 'matrix-neutral-and-zero-roles',
    description:
        'Explain how the zero and identity matrices act under addition and multiplication on compatible'
        + ' shapes.',
    generators: [{module: 'matrix-special-elements', strategy: 'new'}],
    views: [{module: 'matrix-special-element-explain', strategy: 'new'}]
});

const matrixInvertibility = defineImplementationPackage({
    id: 'matrix-invertibility',
    description:
        'Infer from a square matrix’s determinant whether an inverse exists.',
    generators: [{module: 'square-matrix-invertibility', strategy: 'new'}],
    views: [{module: 'matrix-invertibility-infer', strategy: 'new'}]
});

const matrixLinearTransformations = defineImplementationPackage({
    id: 'matrix-linear-transformations',
    description:
        'Apply matrix products to column vectors and explain their action on vectors, plane figures and'
        + ' area.',
    generators: [
        {module: 'matrix-product-pair', strategy: 'new'},
        {module: 'plane-matrix-map', strategy: 'new'}
    ],
    views: [
        {module: 'matrix-product-compute', strategy: 'new'},
        {module: 'matrix-vector-map-explain', strategy: 'new'},
        {module: 'matrix-plane-image-draw', strategy: 'new'},
        {module: 'matrix-plane-area-interpret', strategy: 'new'}
    ]
});

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'N-VM.A.1-recognize-vector', recognizeVectorBuilder, vectorQuantitiesAndNotation,
        'Classify quantities from descriptions such as speed alone versus speed in a specified'
        + ' direction. Justify the choice using magnitude and direction.'
    ),
    ...toImplementationTodos(
        'N-VM.A.1-draw-directed-segment', drawDirectedSegmentBuilder, vectorQuantitiesAndNotation,
        'Given a length, scale and orientation, draw an arrow whose length and arrowhead encode the'
        + ' quantity. Equivalent placements are valid for a free vector.'
    ),
    ...toImplementationTodos(
        'N-VM.A.1-write-vector-symbols', writeVectorSymbolsBuilder, vectorQuantitiesAndNotation,
        'Label the indicated directed quantity and its scalar length with distinct conventional'
        + ' symbols, such as **v** and ‖**v**‖.'
    ),
    ...toImplementationTodos(
        'N-VM.A.2-components-from-endpoints', componentsFromEndpointsBuilder, vectorQuantitiesAndNotation,
        'Given initial and terminal coordinates in a common frame, subtract initial from terminal in'
        + ' each coordinate and give the ordered components.'
    ),
    ...toImplementationTodos(
        'N-VM.A.3-solve-vector-context', solveVectorContextBuilder, vectorQuantityModeling,
        'From a situation involving velocities or other directed quantities, choose relevant vectors,'
        + ' write their relationship, solve it, and give the contextual result with units and direction.'
    ),
    ...toImplementationTodos(
        'N-VM.B.4a-add-head-to-tail', addHeadToTailBuilder, geometricVectorCombinations,
        'Translate the second arrow so its tail meets the first tip, preserve its direction and length,'
        + ' and draw the resultant from the first tail to the final tip.'
    ),
    ...toImplementationTodos(
        'N-VM.B.4a-add-parallelogram', addParallelogramBuilder, geometricVectorCombinations,
        'From common-tail addends, construct the translated opposite sides and mark the diagonal from'
        + ' their common tail as the resultant.'
    ),
    ...toImplementationTodos(
        'N-VM.B.4a-compare-sum-magnitudes', compareSumMagnitudesBuilder, geometricVectorCombinations,
        'Compare several arrow pairs with their resultants and lengths. State the general limitation'
        + ' and distinguish same-direction equality from a strict inequality for a bent path.'
    ),
    ...toImplementationTodos(
        'N-VM.B.4a-add-components', addComponentsBuilder, entrywiseVectorArithmetic,
        'For vectors in the same basis, add the scalar entries in corresponding positions and return'
        + ' the resulting vector.'
    ),
    ...toImplementationTodos(
        'N-VM.B.4b-polar-resultant', polarResultantBuilder, geometricVectorCombinations,
        'Give magnitudes and angles relative to a stated reference direction. Build a sum diagram and'
        + ' determine both its length and its direction in the correct quadrant.'
    ),
    ...toImplementationTodos(
        'N-VM.B.4c-subtract-add-inverse', subtractAddInverseBuilder, geometricVectorCombinations,
        'Establish that w and −w have equal lengths and opposite directions and add to zero. Use this'
        + ' inverse relation to explain v − w = v + (−w).'
    ),
    ...toImplementationTodos(
        'N-VM.B.4c-draw-vector-difference', drawVectorDifferenceBuilder, geometricVectorCombinations,
        'Place v and w at a common tail. Draw v − w from the tip of w to the tip of v and label the'
        + ' endpoints or arrowhead so order is visible.'
    ),
    ...toImplementationTodos(
        'N-VM.B.4c-subtract-components', subtractComponentsBuilder, entrywiseVectorArithmetic,
        'For an ordered difference of coordinate vectors, subtract matching scalars in the stated order'
        + ' and return the resulting vector.'
    ),
    ...toImplementationTodos(
        'N-VM.B.5a-draw-scaled-vector', drawScaledVectorBuilder, vectorScalarAction,
        'Given c and an arrow v, construct cv to scale. A negative multiplier reverses orientation and'
        + ' zero yields the zero vector.'
    ),
    ...toImplementationTodos(
        'N-VM.B.5a-scale-components', scaleComponentsBuilder, vectorScalarAction,
        'Display c and a vector in a fixed basis. Multiply each component by c and return the ordered'
        + ' component list.'
    ),
    ...toImplementationTodos(
        'N-VM.B.5b-compute-scaled-magnitude', computeScaledMagnitudeBuilder, vectorScalarAction,
        'Given c and ‖v‖, compute ‖cv‖ = abs(c)·‖v‖, including negative and zero multipliers.'
    ),
    ...toImplementationTodos(
        'N-VM.B.5b-determine-scaled-direction', determineScaledDirectionBuilder, vectorScalarAction,
        'Give the direction of a nonzero v and the value of c. Determine the direction of cv relative'
        + ' to that reference for both signs of c.'
    ),
    ...toImplementationTodos(
        'N-VM.C.6-encode-data-matrix', encodeDataMatrixBuilder, matrixDataModels,
        'Turn payoffs or other indexed records into a matrix. Supply the row and column keys and place'
        + ' each value at its correct index. In the network variant, encode a displayed graph: fix the'
        + ' vertex order, state the direction and loop conventions, and record the connections between'
        + ' each pair of vertices.'
    ),
    ...toImplementationTodos(
        'N-VM.C.6-manipulate-data-matrix', manipulateDataMatrixBuilder, matrixDataModels,
        'Given a keyed matrix and a request about its records, update specified entries, select a'
        + ' submatrix or reorganize rows or columns. Preserve the correspondence between indices and their'
        + ' contextual meanings and interpret the updated data.'
    ),
    ...toImplementationTodos(
        'N-VM.C.7-scale-matrix', scaleMatrixBuilder, scalarMatrixAction,
        'Given a scalar and a matrix, scale every entry and preserve the original dimensions. A payoff'
        + ' example displays the matrix before and after the change.'
    ),
    ...toImplementationTodos(
        'N-VM.C.8-add-matrices', addMatricesBuilder, matrixArithmetic,
        'Check matching row and column counts and add each pair of corresponding scalar entries. Give'
        + ' the complete result matrix.'
    ),
    ...toImplementationTodos(
        'N-VM.C.8-subtract-matrices', subtractMatricesBuilder, matrixArithmetic,
        'Check equal shapes and subtract corresponding scalar entries in operand order. Give the'
        + ' complete result matrix.'
    ),
    ...toImplementationTodos(
        'N-VM.C.8-multiply-matrices', multiplyMatricesBuilder, matrixArithmetic,
        'Check inner dimensions, give the output shape and compute each entry from the corresponding'
        + ' row and column. Include rectangular products.'
    ),
    ...toImplementationTodos(
        'N-VM.C.9-refute-commutativity', refuteCommutativityBuilder, matrixProductLaws,
        'Produce or verify a same-size square-matrix counterexample. Compare AB with BA, identify a'
        + ' differing entry and state in writing why it refutes the universal claim.'
    ),
    ...toImplementationTodos(
        'N-VM.C.9-apply-associativity', applyAssociativityBuilder, matrixProductLaws,
        'Regroup a product of conformable square matrices, preserving factor order. Explain why the two'
        + ' groupings give the same product.'
    ),
    ...toImplementationTodos(
        'N-VM.C.9-apply-distributivity', applyDistributivityBuilder, matrixProductLaws,
        'Expand a product across a matrix sum on the indicated side and explain why like terms preserve'
        + ' the factor order. Exercise left and right distribution.'
    ),
    ...toImplementationTodos(
        'N-VM.C.10-zero-addition', zeroAdditionBuilder, matrixNeutralAndZeroRoles,
        'Relate A + O and O + A to the scalar zero identity, showing the same-shape zero matrix and'
        + ' resulting entries.'
    ),
    ...toImplementationTodos(
        'N-VM.C.10-zero-product', zeroProductBuilder, matrixNeutralAndZeroRoles,
        'Relate a conformable product AO or OA to multiplying a number by zero. Show the zero output'
        + ' with the dimensions determined by factor order.'
    ),
    ...toImplementationTodos(
        'N-VM.C.10-multiplicative-identity', multiplicativeIdentityBuilder, matrixNeutralAndZeroRoles,
        'Compare AI and IA with multiplication by one. Show the correctly sized identities for each'
        + ' side and explain why A is preserved.'
    ),
    ...toImplementationTodos(
        'N-VM.C.10-determinant-invertibility', determinantInvertibilityBuilder, matrixInvertibility,
        'Use det(A) ≠ 0 iff A has an inverse to infer invertibility from a determinant and to infer'
        + ' determinant status from the existence or absence of an inverse. Include singular examples.'
    ),
    ...toImplementationTodos(
        'N-VM.C.11-apply-matrix-column', applyMatrixColumnBuilder, matrixLinearTransformations,
        'Display a compatible m × n matrix and n × 1 column. Compute all row products and express the m'
        + ' × 1 output as vector coordinates.'
    ),
    ...toImplementationTodos(
        'N-VM.C.11-interpret-vector-map', interpretVectorMapBuilder, matrixLinearTransformations,
        'Use the columns as images of the input basis to explain how the matrix assigns each input'
        + ' vector one vector in the output space. Show how that rule determines the image of the'
        + ' supplied vector in the stated bases.'
    ),
    ...toImplementationTodos(
        'N-VM.C.12-transform-plane', transformPlaneBuilder, matrixLinearTransformations,
        'Show axes and a 2 × 2 matrix. Apply the same rule to every labeled point or vertex, identify'
        + ' its corresponding image, and draw the image in the plane. Include non-isometries and'
        + ' singular maps for which distinct inputs can have the same image.'
    ),
    ...toImplementationTodos(
        'N-VM.C.12-interpret-area-factor', interpretAreaFactorBuilder, matrixLinearTransformations,
        'From a 2 × 2 matrix and a region, relate the image area to abs(det A) times the original area.'
        + ' Show negative determinants with nonnegative area factors and singular examples with collapsed'
        + ' area.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
