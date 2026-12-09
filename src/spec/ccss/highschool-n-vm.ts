import {Ability, Area, Scope} from 'edugraph-ts';
import DatasetPermutationBuilder, {toTargets} from '../../lib/dataset-permutation-builder.ts';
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

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'N-VM.B.5a-draw-scaled-vector', drawScaledVectorBuilder,
        'Given c and an arrow v, construct cv to scale. A negative multiplier reverses orientation and'
        + ' zero yields the zero vector.'
    ),
    ...toTargets(
        'N-VM.B.5a-scale-components', scaleComponentsBuilder,
        'Display c and a vector in a fixed basis. Multiply each component by c and return the ordered'
        + ' component list.'
    ),
    ...toTargets(
        'N-VM.B.5b-compute-scaled-magnitude', computeScaledMagnitudeBuilder,
        'Given c and ‖v‖, compute ‖cv‖ = abs(c)·‖v‖, including negative and zero multipliers.'
    ),
    ...toTargets(
        'N-VM.B.5b-determine-scaled-direction', determineScaledDirectionBuilder,
        'Give the direction of a nonzero v and the value of c. Determine the direction of cv relative'
        + ' to that reference for both signs of c.'
    ),
    ...toTargets(
        'N-VM.B.4a-add-head-to-tail', addHeadToTailBuilder,
        'Translate the second arrow so its tail meets the first tip, preserve its direction and length,'
        + ' and draw the resultant from the first tail to the final tip.'
    ),
    ...toTargets(
        'N-VM.B.4a-add-parallelogram', addParallelogramBuilder,
        'From common-tail addends, construct the translated opposite sides and mark the diagonal from'
        + ' their common tail as the resultant.'
    ),
    ...toTargets(
        'N-VM.B.4a-compare-sum-magnitudes', compareSumMagnitudesBuilder,
        'Compare several arrow pairs with their resultants and lengths. State the general limitation'
        + ' and distinguish same-direction equality from a strict inequality for a bent path.'
    ),
    ...toTargets(
        'N-VM.B.4a-add-components', addComponentsBuilder,
        'For vectors in the same basis, add the scalar entries in corresponding positions and return'
        + ' the resulting vector.'
    ),
    ...toTargets(
        'N-VM.B.4b-polar-resultant', polarResultantBuilder,
        'Give magnitudes and angles relative to a stated reference direction. Build a sum diagram and'
        + ' determine both its length and its direction in the correct quadrant.'
    ),
    ...toTargets(
        'N-VM.B.4c-subtract-add-inverse', subtractAddInverseBuilder,
        'Establish that w and −w have equal lengths and opposite directions and add to zero. Use this'
        + ' inverse relation to explain v − w = v + (−w).'
    ),
    ...toTargets(
        'N-VM.B.4c-draw-vector-difference', drawVectorDifferenceBuilder,
        'Place v and w at a common tail. Draw v − w from the tip of w to the tip of v and label the'
        + ' endpoints or arrowhead so order is visible.'
    ),
    ...toTargets(
        'N-VM.B.4c-subtract-components', subtractComponentsBuilder,
        'For an ordered difference of coordinate vectors, subtract matching scalars in the stated order'
        + ' and return the resulting vector.'
    ),
    ...toTargets(
        'N-VM.C.6-encode-data-matrix', encodeDataMatrixBuilder,
        'Turn payoffs or other indexed records into a matrix. Supply the row and column keys and place'
        + ' each value at its correct index. In the network variant, encode a displayed graph: fix the'
        + ' vertex order, state the direction and loop conventions, and record the connections between'
        + ' each pair of vertices.'
    ),
    ...toTargets(
        'N-VM.C.6-manipulate-data-matrix', manipulateDataMatrixBuilder,
        'Given a keyed matrix and a request about its records, update specified entries, select a'
        + ' submatrix or reorganize rows or columns. Preserve the correspondence between indices and their'
        + ' contextual meanings and interpret the updated data.'
    ),
    ...toTargets(
        'N-VM.C.7-scale-matrix', scaleMatrixBuilder,
        'Given a scalar and a matrix, scale every entry and preserve the original dimensions. A payoff'
        + ' example displays the matrix before and after the change.'
    ),
    ...toTargets(
        'N-VM.C.8-add-matrices', addMatricesBuilder,
        'Check matching row and column counts and add each pair of corresponding scalar entries. Give'
        + ' the complete result matrix.'
    ),
    ...toTargets(
        'N-VM.C.8-subtract-matrices', subtractMatricesBuilder,
        'Check equal shapes and subtract corresponding scalar entries in operand order. Give the'
        + ' complete result matrix.'
    ),
    ...toTargets(
        'N-VM.C.8-multiply-matrices', multiplyMatricesBuilder,
        'Check inner dimensions, give the output shape and compute each entry from the corresponding'
        + ' row and column. Include rectangular products.'
    ),
    ...toTargets(
        'N-VM.C.9-refute-commutativity', refuteCommutativityBuilder,
        'Produce or verify a same-size square-matrix counterexample. Compare AB with BA, identify a'
        + ' differing entry and state in writing why it refutes the universal claim.'
    ),
    ...toTargets(
        'N-VM.C.9-apply-associativity', applyAssociativityBuilder,
        'Regroup a product of conformable square matrices, preserving factor order. Explain why the two'
        + ' groupings give the same product.'
    ),
    ...toTargets(
        'N-VM.C.9-apply-distributivity', applyDistributivityBuilder,
        'Expand a product across a matrix sum on the indicated side and explain why like terms preserve'
        + ' the factor order. Exercise left and right distribution.'
    ),
    ...toTargets(
        'N-VM.C.10-determinant-invertibility', determinantInvertibilityBuilder,
        'Use det(A) ≠ 0 iff A has an inverse to infer invertibility from a determinant and to infer'
        + ' determinant status from the existence or absence of an inverse. Include singular examples.'
    ),
    ...toTargets(
        'N-VM.C.11-apply-matrix-column', applyMatrixColumnBuilder,
        'Display a compatible m × n matrix and n × 1 column. Compute all row products and express the m'
        + ' × 1 output as vector coordinates.'
    ),
    ...toTargets(
        'N-VM.C.11-interpret-vector-map', interpretVectorMapBuilder,
        'Use the columns as images of the input basis to explain how the matrix assigns each input'
        + ' vector one vector in the output space. Show how that rule determines the image of the'
        + ' supplied vector in the stated bases.'
    ),
    ...toTargets(
        'N-VM.C.12-transform-plane', transformPlaneBuilder,
        'Show axes and a 2 × 2 matrix. Apply the same rule to every labeled point or vertex, identify'
        + ' its corresponding image, and draw the image in the plane. Include non-isometries and'
        + ' singular maps for which distinct inputs can have the same image.'
    ),
    ...toTargets(
        'N-VM.C.12-interpret-area-factor', interpretAreaFactorBuilder,
        'From a 2 × 2 matrix and a region, relate the image area to abs(det A) times the original area.'
        + ' Show negative determinants with nonnegative area factors and singular examples with collapsed'
        + ' area.'
    ),
    ...toTargets(
        'N-VM.C.10-zero-addition', zeroAdditionBuilder,
        'Relate A + O and O + A to the scalar zero identity, showing the same-shape zero matrix and'
        + ' resulting entries.'
    ),
    ...toTargets(
        'N-VM.C.10-zero-product', zeroProductBuilder,
        'Relate a conformable product AO or OA to multiplying a number by zero. Show the zero output'
        + ' with the dimensions determined by factor order.'
    ),
    ...toTargets(
        'N-VM.C.10-multiplicative-identity', multiplicativeIdentityBuilder,
        'Compare AI and IA with multiplication by one. Show the correctly sized identities for each'
        + ' side and explain why A is preserved.'
    ),
    ...toTargets(
        'N-VM.A.1-recognize-vector', recognizeVectorBuilder,
        'Classify quantities from descriptions such as speed alone versus speed in a specified'
        + ' direction. Justify the choice using magnitude and direction.'
    ),
    ...toTargets(
        'N-VM.A.1-draw-directed-segment', drawDirectedSegmentBuilder,
        'Given a length, scale and orientation, draw an arrow whose length and arrowhead encode the'
        + ' quantity. Equivalent placements are valid for a free vector.'
    ),
    ...toTargets(
        'N-VM.A.1-write-vector-symbols', writeVectorSymbolsBuilder,
        'Label the indicated directed quantity and its scalar length with distinct conventional'
        + ' symbols, such as **v** and ‖**v**‖.'
    ),
    ...toTargets(
        'N-VM.A.2-components-from-endpoints', componentsFromEndpointsBuilder,
        'Given initial and terminal coordinates in a common frame, subtract initial from terminal in'
        + ' each coordinate and give the ordered components.'
    ),
    ...toTargets(
        'N-VM.A.3-solve-vector-context', solveVectorContextBuilder,
        'From a situation involving velocities or other directed quantities, choose relevant vectors,'
        + ' write their relationship, solve it, and give the contextual result with units and direction.'
    )
];

export const implementationTodos: ImplementationTodo[] = [

];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [];
