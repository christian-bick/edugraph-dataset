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

// The Complex Number System (N-CN)

const specifyImaginaryUnitBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexNumberStructure,
    Ability.ConceptSpecification,
    Scope.ComplexNumbers
]);

const expressStandardFormBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexNumberStructure,
    Ability.Formalization,
    Scope.ComplexNumbers
]);

const addComplexNumbersBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Addition,
    Area.CommutativeLaw,
    Area.AssociativeLaw,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]);

const subtractComplexNumbersBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Subtraction,
    Area.CommutativeLaw,
    Area.AssociativeLaw,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]);

const multiplyComplexNumbersBuilder = new DatasetPermutationBuilder().addLabels([
    Area.Multiplication,
    Area.DistributiveLaw,
    Area.CommutativeLaw,
    Area.AssociativeLaw,
    Area.ComplexNumberStructure,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]);

const findConjugateBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexConjugation,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]);

const modulusByConjugationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexConjugation,
    Area.ComplexModulus,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]);

const quotientByConjugationBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexConjugation,
    Area.Division,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]);

const plotRectangularFormBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Ability.VisualArticulation,
    Scope.ComplexNumbers
]);

const plotPolarFormBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.ComplexPolarNotation,
    Ability.VisualArticulation,
    Scope.ComplexNumbers
]);

const justifyEquivalentFormsBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.ComplexPolarNotation,
    Area.PolarCoordinateRepresentation,
    Ability.DeductiveReasoning,
    Scope.ComplexNumbers
]);

const constructGeometricSumBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.ComplexArithmeticGeometry,
    Area.Addition,
    Ability.VisualArticulation,
    Scope.ComplexNumbers
]);

const computeGeometricSumBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.ComplexArithmeticGeometry,
    Area.Addition,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]);

const constructGeometricDifferenceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.ComplexArithmeticGeometry,
    Area.Subtraction,
    Ability.VisualArticulation,
    Scope.ComplexNumbers
]);

const computeGeometricDifferenceBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.ComplexArithmeticGeometry,
    Area.Subtraction,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]);

const constructGeometricProductBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.ComplexArithmeticGeometry,
    Area.Multiplication,
    Area.ComplexModulus,
    Area.ComplexArgument,
    Ability.VisualArticulation,
    Scope.ComplexNumbers
]);

const computeGeometricProductBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.ComplexArithmeticGeometry,
    Area.Multiplication,
    Area.ComplexModulus,
    Area.ComplexArgument,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]).applyLabelVariants([
    [],
    [Area.DeMoivreIdentity]
]);

const constructGeometricConjugateBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.ComplexArithmeticGeometry,
    Area.ComplexConjugation,
    Ability.VisualArticulation,
    Scope.ComplexNumbers
]);

const computeGeometricConjugateBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.ComplexArithmeticGeometry,
    Area.ComplexConjugation,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]);

const distanceByModulusBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.ComplexModulus,
    Area.CoordinateDistance,
    Area.Subtraction,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]);

const midpointByAverageBuilder = new DatasetPermutationBuilder().addLabels([
    Area.ComplexPlane,
    Area.MidpointCalculation,
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]);

const solveComplexQuadraticBuilder = new DatasetPermutationBuilder().addLabels([
    Area.QuadraticExpressionDependence,
    Area.EquationSolving,
    Area.ComplexNumberStructure,
    Scope.ComplexNumbers,
    Scope.SingleVariable,
    Ability.ProcedureExecution
]);

const extendPolynomialIdentitiesBuilder = new DatasetPermutationBuilder().addLabels([
    Ability.ProcedureExecution,
    Scope.ComplexNumbers
]).applyLabelVariants([
    [Area.PolynomialRewriting],
    [Area.DifferenceOfSquaresIdentity],
    [Area.BinomialSquareIdentities]
]);

const stateFundamentalTheoremBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FundamentalTheoremOfAlgebra,
    Ability.Formalization,
    Scope.ComplexNumbers
]);

const proveQuadraticCaseBuilder = new DatasetPermutationBuilder().addLabels([
    Area.FundamentalTheoremOfAlgebra,
    Area.QuadraticExpressionDependence,
    Scope.DirectProof,
    Ability.DeductiveReasoning,
    Ability.TextualArticulation,
    Scope.ComplexNumbers
]);

const complexNumberStructure = defineImplementationPackage({
    id: 'complex-number-structure',
    description:
        'Define the imaginary unit and represent a complex number by its real and imaginary parts.',
    generators: [{module: 'complex-number-structure-relations', strategy: 'new'}],
    views: [
        {module: 'imaginary-unit-definition', strategy: 'new'},
        {module: 'complex-standard-form', strategy: 'new'}
    ]
});

const complexArithmetic = defineImplementationPackage({
    id: 'complex-arithmetic',
    description:
        'Use the operation laws and the defining relation for i to add, subtract and multiply complex'
        + ' numbers.',
    generators: [{module: 'complex-arithmetic-relations', strategy: 'new'}],
    views: [{module: 'complex-arithmetic-calculation', strategy: 'new'}]
});

const complexConjugateCalculations = defineImplementationPackage({
    id: 'complex-conjugate-calculations',
    description:
        'Calculate a conjugate and use conjugation to find a modulus or express a quotient in'
        + ' rectangular form.',
    generators: [{module: 'complex-conjugate-relations', strategy: 'new'}],
    views: [{module: 'complex-conjugate-calculation', strategy: 'new'}]
});

const complexPlaneRepresentations = defineImplementationPackage({
    id: 'complex-plane-representations',
    description:
        'Plot rectangular or polar forms and justify their agreement through coordinate projections.',
    generators: [{module: 'complex-plane-coordinates', strategy: 'new'}],
    views: [
        {module: 'complex-plane-point-plot', strategy: 'new'},
        {module: 'complex-form-equivalence-explanation', strategy: 'new'}
    ]
});

const complexPlaneOperations = defineImplementationPackage({
    id: 'complex-plane-operations',
    description:
        'Construct and calculate geometric representations of complex addition, subtraction,'
        + ' multiplication and conjugation.',
    generators: [{module: 'complex-plane-operation-relations', strategy: 'new'}],
    views: [
        {module: 'complex-plane-operation-construction', strategy: 'new'},
        {module: 'complex-plane-operation-calculation', strategy: 'new'}
    ]
});

const complexPlaneSegmentMeasures = defineImplementationPackage({
    id: 'complex-plane-segment-measures',
    description:
        'Use the complex endpoints of a segment to find its distance and midpoint.',
    generators: [{module: 'complex-plane-segments', strategy: 'new'}],
    views: [{module: 'complex-plane-segment-calculation', strategy: 'new'}]
});

const complexQuadraticSolutions = defineImplementationPackage({
    id: 'complex-quadratic-solutions',
    description:
        'Use real-coefficient quadratic equations with negative discriminant to obtain both nonreal'
        + ' roots in rectangular form.',
    generators: [{module: 'quadratic-equations', strategy: 'reuse'}],
    views: [{module: 'quadratic-complex-roots', strategy: 'reuse'}]
});

const complexPolynomialIdentities = defineImplementationPackage({
    id: 'complex-polynomial-identities',
    description:
        'Rewrite polynomial identities over complex numbers and use the defining relation for i.',
    generators: [{module: 'complex-polynomial-identity-relations', strategy: 'new'}],
    views: [{module: 'complex-polynomial-identity-rewrite', strategy: 'new'}]
});

const fundamentalTheoremOfAlgebra = defineImplementationPackage({
    id: 'fundamental-theorem-of-algebra',
    description:
        'State the Fundamental Theorem of Algebra with multiplicity and prove its quadratic case for'
        + ' arbitrary complex coefficients.',
    generators: [
        {module: 'complex-polynomial-identity-relations', strategy: 'new'},
        {module: 'quadratic-equations', strategy: 'reuse'}
    ],
    views: [
        {module: 'fundamental-theorem-statement', strategy: 'new'},
        {module: 'quadratic-root-theorem-proof', strategy: 'new'}
    ]
});

export const spec: CompetencyTarget[] = [];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'N-CN.A.1-specify-imaginary-unit', specifyImaginaryUnitBuilder, complexNumberStructure,
        'Asked what distinguishes the designated imaginary unit i from a real number, give its defining'
        + ' relation i² = −1.'
    ),
    ...toImplementationTodos(
        'N-CN.A.1-express-standard-form', expressStandardFormBuilder, complexNumberStructure,
        'Complete the general expression a + bi and identify a and b as real. Use the real and'
        + ' imaginary parts of a supplied example, including a zero part when applicable.'
    ),
    ...toImplementationTodos(
        'N-CN.A.2-add-complex-numbers', addComplexNumbersBuilder, complexArithmetic,
        'Reorder and regroup real terms and imaginary terms in a displayed sum, then give its value in'
        + ' standard form.'
    ),
    ...toImplementationTodos(
        'N-CN.A.2-subtract-complex-numbers', subtractComplexNumbersBuilder, complexArithmetic,
        'Write subtraction as addition of the opposite, reorder and regroup the signed component terms,'
        + ' and obtain the difference. Apply the addition laws to the signed sum.'
    ),
    ...toImplementationTodos(
        'N-CN.A.2-multiply-complex-numbers', multiplyComplexNumbersBuilder, complexArithmetic,
        'Distribute both binomials, rearrange and group the expanded terms, and use i² = −1 to obtain'
        + ' the real and imaginary parts.'
    ),
    ...toImplementationTodos(
        'N-CN.A.3-find-conjugate', findConjugateBuilder, complexConjugateCalculations,
        'Give the conjugate of a + bi, keeping a and reversing the sign of b.'
    ),
    ...toImplementationTodos(
        'N-CN.A.3-modulus-by-conjugation', modulusByConjugationBuilder, complexConjugateCalculations,
        'Determine the conjugate, form the product of z and its conjugate, and take its nonnegative'
        + ' square root.'
    ),
    ...toImplementationTodos(
        'N-CN.A.3-quotient-by-conjugation', quotientByConjugationBuilder, complexConjugateCalculations,
        'Multiply numerator and nonreal denominator by the denominator’s conjugate, simplify the real'
        + ' denominator, and give the quotient in standard form.'
    ),
    ...toImplementationTodos(
        'N-CN.B.4-plot-rectangular-form', plotRectangularFormBuilder, complexPlaneRepresentations,
        'Given a + bi, place and label its point at (a,b) using the real and imaginary axes. Include'
        + ' real-axis and imaginary-axis inputs.'
    ),
    ...toImplementationTodos(
        'N-CN.B.4-plot-polar-form', plotPolarFormBuilder, complexPlaneRepresentations,
        'Use the radius and angle in a polar expression to locate and label the point, including axis'
        + ' points. At radius zero place the origin for any supplied angle.'
    ),
    ...toImplementationTodos(
        'N-CN.B.4-justify-equivalent-forms', justifyEquivalentFormsBuilder, complexPlaneRepresentations,
        'Relate a and b to r cos θ and r sin θ using the axis projections. Explain why the two'
        + ' expressions consequently locate the same complex number.'
    ),
    ...toImplementationTodos(
        'N-CN.B.5-construct-geometric-sum', constructGeometricSumBuilder, complexPlaneOperations,
        'Draw the second addend as a displacement starting at the first point and label the resulting'
        + ' sum.'
    ),
    ...toImplementationTodos(
        'N-CN.B.5-compute-geometric-sum', computeGeometricSumBuilder, complexPlaneOperations,
        'Use a translation on labeled real and imaginary axes to determine and write the complex sum.'
    ),
    ...toImplementationTodos(
        'N-CN.B.5-construct-geometric-difference',
        constructGeometricDifferenceBuilder, complexPlaneOperations,
        'Construct the displacement from subtrahend to minuend and show the corresponding difference'
        + ' based at the origin.'
    ),
    ...toImplementationTodos(
        'N-CN.B.5-compute-geometric-difference', computeGeometricDifferenceBuilder, complexPlaneOperations,
        'Read the oriented displacement from subtrahend to minuend and compute the complex difference.'
    ),
    ...toImplementationTodos(
        'N-CN.B.5-construct-geometric-product', constructGeometricProductBuilder, complexPlaneOperations,
        'Construct and label the image of the first factor after rotation through the second factor’s'
        + ' argument and scaling by its modulus. Mark both quantities on the diagram. Both factors are'
        + ' nonzero, so each argument is defined.'
    ),
    ...toImplementationTodos(
        'N-CN.B.5-compute-geometric-product', computeGeometricProductBuilder, complexPlaneOperations,
        'Multiply the displayed moduli and add the displayed arguments of two nonzero factors to'
        + ' calculate a product. In the power variant, apply the integer-power identity on the polar'
        + ' diagram to multiply the angle and raise the modulus to the power.'
    ),
    ...toImplementationTodos(
        'N-CN.B.5-construct-geometric-conjugate', constructGeometricConjugateBuilder, complexPlaneOperations,
        'Construct and label the reflected point across the real axis of the complex plane.'
    ),
    ...toImplementationTodos(
        'N-CN.B.5-compute-geometric-conjugate', computeGeometricConjugateBuilder, complexPlaneOperations,
        'Use reflection in the real axis to read off the conjugate’s real and imaginary parts and write'
        + ' its value.'
    ),
    ...toImplementationTodos(
        'N-CN.B.6-distance-by-modulus', distanceByModulusBuilder, complexPlaneSegmentMeasures,
        'With two complex endpoints, form their difference, then compute its modulus as the length of'
        + ' the marked segment.'
    ),
    ...toImplementationTodos(
        'N-CN.B.6-midpoint-by-average', midpointByAverageBuilder, complexPlaneSegmentMeasures,
        'Average the labeled endpoints as complex numbers, giving the midpoint in a + bi form on the'
        + ' segment.'
    ),
    ...toImplementationTodos(
        'N-CN.C.7-solve-complex-quadratic', solveComplexQuadraticBuilder, complexQuadraticSolutions,
        'Solve a real-coefficient quadratic of degree exactly two in one unknown with negative'
        + ' discriminant. Give both nonreal roots in exact form a ± bi.'
    ),
    ...toImplementationTodos(
        'N-CN.C.8-extend-polynomial-identities',
        extendPolynomialIdentitiesBuilder, complexPolynomialIdentities,
        'Rewrite a polynomial by specializing an identity at a genuinely complex quantity. Exhibit both'
        + ' sides as identically equal for the variable, including the factorization of x² + 4.'
    ),
    ...toImplementationTodos(
        'N-CN.C.9-state-fundamental-theorem', stateFundamentalTheoremBuilder, fundamentalTheoremOfAlgebra,
        'Complete the general theorem for a nonconstant complex polynomial, stating existence of a'
        + ' complex root or its equivalent complete linear factorization with multiplicities. A displayed'
        + ' polynomial with its degree and complete factorization over ℂ illustrates the statement.'
    ),
    ...toImplementationTodos(
        'N-CN.C.9-prove-quadratic-case', proveQuadraticCaseBuilder, fundamentalTheoremOfAlgebra,
        'Give a general argument in words and equations for complex coefficients and nonzero leading'
        + ' coefficient. Use existence of a complex square root of the discriminant and account for the'
        + ' repeated-root case in the factorization.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: [
            'N-CN.C.7-solve-complex-quadratic',
            'A-REI.B.4b-write-complex-quadratic-roots'
        ],
        reason:
            'Both ask for the complete solution set of a real-coefficient quadratic with negative'
            + ' discriminant, written as a ± bi. Each competency implies the other, and the builders are'
            + ' identical. A-REI owns the generator and the view. The other A-REI.B.4b definitions, which'
            + ' choose a method or recognize nonreal roots, remain separate.'
    }
];
