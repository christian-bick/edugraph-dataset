import {Ability, Area} from 'edugraph-ts';
import DatasetPermutationBuilder, {
    defineImplementationPackage,
    toImplementationTodos,
    toTargets
} from '../../lib/dataset-permutation-builder.ts';
import type {BeyondScopeEntry, CompetencyTarget, ImplementationTodo, OntologyTodo, TargetEquivalence} from '../../types/ml-engine.ts';

const circleCircumferenceArgumentImplementation = defineImplementationPackage({
    id: 'circle-circumference-argument',
    description: 'Use similar polygon refinements to derive the relationship between diameter and circumference.',
    generators: [
        {module: 'circle-perimeter-refinements', strategy: 'new'}
    ],
    views: [
        {module: 'circle-circumference-derivation', strategy: 'new'}
    ]
});

const solidVolumeArgumentsImplementation = defineImplementationPackage({
    id: 'solid-volume-arguments',
    description: 'Justify volume formulas using decompositions and equal cross-sectional areas.',
    generators: [
        {module: 'solid-volume-argument-relations', strategy: 'new'}
    ],
    views: [
        {module: 'solid-volume-formula-derivation', strategy: 'new'}
    ]
});

const pyramidVolumeProblemsImplementation = defineImplementationPackage({
    id: 'pyramid-volume-problems',
    description: 'Use polygonal base area and perpendicular height to find pyramid volume or a missing measurement.',
    generators: [
        {module: 'pyramid-volume-relations', strategy: 'new'}
    ],
    views: [
        {module: 'pyramid-volume-calculation', strategy: 'new'},
        {module: 'pyramid-volume-inversion', strategy: 'new'},
        {module: 'pyramid-volume-inversion-story', strategy: 'new'}
    ]
});

const identifyPlaneSectionsImplementation = defineImplementationPackage({
    id: 'identify-plane-sections',
    description: 'Describe planar slices across the specified range of solids.',
    generators: [
        {module: 'solid-plane-sections', strategy: 'reuse'},
        {module: 'spatial-solid-sections', strategy: 'new'}
    ],
    views: [
        {module: 'solid-section-description', strategy: 'reuse'},
        {module: 'spatial-section-description', strategy: 'new'}
    ]
});

const identifySolidsOfRevolutionImplementation = defineImplementationPackage({
    id: 'identify-solids-of-revolution',
    description: 'Reconstruct the solid traced by a plane region rotating around a specified axis.',
    generators: [
        {module: 'region-revolution-relations', strategy: 'new'}
    ],
    views: [
        {module: 'solid-revolution-identification', strategy: 'new'}
    ]
});

const volumeActions = [[Ability.ProcedureExecution], [Ability.ProcedureInversion]];
const volumeContexts = [[], [Ability.TextualReception]];

const deriveCircleAreaBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Circle, Area.Pi, Area.Equation, Area.AreaCalculation, Area.CircumferenceCalculation,
        Ability.ProcedureDerivation
    ]);

const useCylinderVolumeBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Cylinder, Area.VolumeCalculation, Area.Pi, Area.Equation
    ])
    .applyLabelVariants(volumeActions)
    .applyLabelVariants(volumeContexts);

const useConeVolumeBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Cone, Area.VolumeCalculation, Area.Pi, Area.Equation
    ])
    .applyLabelVariants(volumeActions)
    .applyLabelVariants(volumeContexts);

const useSphereVolumeBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Sphere, Area.VolumeCalculation, Area.Pi, Area.Equation
    ])
    .applyLabelVariants(volumeActions)
    .applyLabelVariants(volumeContexts);

const deriveCircleCircumferenceBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Circle, Area.Pi, Area.CircumferenceCalculation, Area.Equation, Area.SimilarityRelation,
        Ability.ProcedureDerivation
    ]);

const deriveCylinderVolumeBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Cylinder, Area.Prism, Area.CavalieriPrinciple, Area.VolumeCalculation, Area.Pi, Area.Equation,
        Ability.ProcedureDerivation
    ]);

const derivePyramidVolumeBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Pyramid, Area.Prism, Area.ShapeDecomposition, Area.CavalieriPrinciple, Area.VolumeCalculation,
        Area.Equation, Ability.ProcedureDerivation
    ]);

const deriveConeVolumeBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Cone, Area.Pyramid, Area.CavalieriPrinciple, Area.VolumeCalculation, Area.Pi, Area.Equation,
        Ability.ProcedureDerivation
    ]);

const justifyVolumesByCavalieriBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.CavalieriPrinciple, Area.VolumeCalculation, Area.Equation, Ability.ProcedureDerivation
    ])
    .applyLabelVariants([
        [Area.Sphere, Area.Pi],
        [Area.Prism],
        [Area.Pyramid],
        [Area.Cylinder],
        [Area.Cone]
    ]);

const usePyramidVolumeBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Pyramid, Area.VolumeCalculation, Area.Equation
    ])
    .applyLabelVariants(volumeActions)
    .applyLabelVariants(volumeContexts);

const identifyPlaneSectionsBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.Plane, Area.IntersectionRelation, Ability.SpatialInterpretation
    ])
    .applyLabelVariants([
        [Area.RectangularPrism],
        [Area.Pyramid, Area.Rectangle],
        [Area.Prism],
        [Area.Pyramid],
        [Area.Cylinder],
        [Area.Cone],
        [Area.Sphere]
    ]);

const identifySolidsOfRevolutionBuilder = new DatasetPermutationBuilder()
    .addLabels([
        Area.SolidOfRevolution, Area.Rotation, Ability.SpatialInterpretation
    ]);

export const spec: CompetencyTarget[] = [
    ...toTargets(
        'G-GMD.A.1-derive-circle-area', deriveCircleAreaBuilder,
        'Rearrange equal sectors and refine the subdivision. Use area preservation and the limiting rectangle of height r and base C/2 to obtain A=Cr/2=πr².'
    ),
    ...toTargets(
        'G-GMD.A.3-use-cylinder-volume', useCylinderVolumeBuilder,
        'Identify the circular base and perpendicular height, including oblique cases. Use V=πr²h to solve for volume or recover a missing radial measure.'
    ),
    ...toTargets(
        'G-GMD.A.3-use-cone-volume', useConeVolumeBuilder,
        'Apply V=πr²h/3 to the circular base, using perpendicular height, or recover the radius from volume and height.'
    ),
    ...toTargets(
        'G-GMD.A.3-use-sphere-volume', useSphereVolumeBuilder,
        'Use the cubed radius in V=4πr³/3 or take a cube root to recover the radius. Distinguish diameter and radius and show the correct units.'
    )
];

export const implementationTodos: ImplementationTodo[] = [
    ...toImplementationTodos(
        'G-GMD.A.1-derive-circle-circumference', deriveCircleCircumferenceBuilder,
        circleCircumferenceArgumentImplementation,
        'Scale similar inscribed polygons together with their circles. As the meshes refine, the perimeters approach the circumferences. Explain why C/d is invariant and how naming that ratio π gives C=πd=2πr.'
    ),
    ...toImplementationTodos(
        'G-GMD.A.1-derive-cylinder-volume', deriveCylinderVolumeBuilder,
        solidVolumeArgumentsImplementation,
        'Compare equal-height solids with equal base area B. Their parallel sections have constant area B throughout. Transfer V=Bh from the prism and substitute B=πr². Include an oblique cylinder measured by perpendicular height.'
    ),
    ...toImplementationTodos(
        'G-GMD.A.1-derive-pyramid-volume', derivePyramidVolumeBuilder,
        solidVolumeArgumentsImplementation,
        'Dissect a triangular prism into triangular pyramids and establish the equal-volume comparisons giving Bh/3. Explain how triangulating the base and adding the parts extends the result to a polygonal pyramid.'
    ),
    ...toImplementationTodos(
        'G-GMD.A.1-derive-cone-volume', deriveConeVolumeBuilder,
        solidVolumeArgumentsImplementation,
        'Compare a cone with a pyramid of equal height and equal base area. At each height the parallel sections have equal area by the same squared similarity factor. Transfer the known pyramid formula and substitute B=πr².'
    ),
    ...toImplementationTodos(
        'G-GMD.A.2-justify-volumes-by-cavalieri', justifyVolumesByCavalieriBuilder,
        solidVolumeArgumentsImplementation,
        'Supply a known comparison solid of equal height. Give an informal argument explaining why the sections have equal area at any common height and why the comparison establishes the volume formula. For a hemisphere use a cylinder minus a cone, whose section has area π(r²−z²), then double. Include other solids with justified comparison bodies.'
    ),
    ...toImplementationTodos(
        'G-GMD.A.3-use-pyramid-volume', usePyramidVolumeBuilder,
        pyramidVolumeProblemsImplementation,
        'Determine the polygonal base area B from the supplied data as needed, distinguish perpendicular from slant height, and use V=Bh/3 to find the volume or recover height or base area. Give units and check the result.'
    ),
    ...toImplementationTodos(
        'G-GMD.B.4-identify-plane-sections', identifyPlaneSectionsBuilder,
        identifyPlaneSectionsImplementation,
        'From the solid and cutting plane, infer the section and describe it by its defining features. Include slices across curved boundaries, oblique cuts and different plane orientations in polyhedra. Use nondegenerate cuts and distinguish a face-on section from its perspective projection.'
    ),
    ...toImplementationTodos(
        'G-GMD.B.4-identify-solids-of-revolution', identifySolidsOfRevolutionBuilder,
        identifySolidsOfRevolutionImplementation,
        'Given a filled plane region, a specified coplanar axis and a full turn, identify the resulting solid. Show how a different axis can change the solid, including a hole for a region separated from its axis.'
    )
];

export const ontologyTodos: OntologyTodo[] = [];

export const beyondScope: BeyondScopeEntry[] = [];

export const equivalentTargets: TargetEquivalence[] = [
    {
        targets: ['G-GMD.A.1-derive-circle-area', '7.G.B.4-derive-circle-area-circumference-relation'],
        reason: 'Both definitions ask for the same informal equal-sector rearrangement on a circle of radius r. The learner explains why the limiting base is C/2, why the height tends to r and why the area is (C/2)r, with C=2πr. This is the same derivation for all circles. Grade 7\'s recall and formula use are separate. The high school circumference and solid-volume derivations are separate.'
    }
];
