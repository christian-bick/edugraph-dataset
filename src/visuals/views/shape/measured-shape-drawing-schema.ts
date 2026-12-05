import {Ability, Area, Scope} from 'edugraph-ts';
import {selectExactLabelSetMap} from '../../../lib/resolvers.ts';
import type {ViewCompatibilityRule} from '../../../types/compatibility.ts';

const legacyClaims = [Area.ShapeClassification, Scope.ShapeAttributes, Ability.ConceptSpecification] as const;

export function measuredShapeDrawingSchema(instrument: typeof Scope.Protractor | typeof Scope.Compass) {
    const presentations = [
        [legacyClaims, 'attributes'],
        [[], 'freehand'],
        [[Scope.DigitalGeometryTool], 'digital'],
        [[Scope.PhysicalRuler, instrument], 'physical-tools']
    ] as const;
    return {
        presentation: [[...legacyClaims, Scope.DigitalGeometryTool, Scope.PhysicalRuler, instrument],
            selectExactLabelSetMap(presentations), presentations.map(([labels]) => labels)]
    } as const;
}

export function measuredDrawingCompatibility(family: 'linear' | 'circular'): ViewCompatibilityRule {
    const drawing = family === 'linear' ? Area.LinearShapeDrawing : Area.CircularShapeDrawing;
    const instrument = family === 'linear' ? Scope.Protractor : Scope.Compass;
    return {
        id: 'classification-or-measured-drawing',
        dependencies: [
            {scope: 'target', label: Area.ShapeClassification},
            {scope: 'target', label: drawing},
            {scope: 'target', label: Scope.PhysicalRuler},
            {scope: 'target', label: instrument},
            {scope: 'view', label: Area.ShapeClassification},
            {scope: 'view', label: Scope.PhysicalRuler},
            {scope: 'generator', label: Scope.ProvidedMeasurement},
            {scope: 'generator', label: Area.ParallelismRelation},
            {scope: 'generator', label: Area.Circle},
            {scope: 'generator', label: Area.Triangle}
        ],
        predicate: context => {
            const legacy = context.has('view', Area.ShapeClassification);
            if (legacy !== context.has('target', Area.ShapeClassification)) return false;
            const suppliedLengths = context.has('generator', Scope.ProvidedMeasurement);
            const parallelSides = context.has('generator', Area.ParallelismRelation);
            if (legacy) return !suppliedLengths && !parallelSides;
            const measured = family === 'circular'
                ? context.has('generator', Area.Circle) && suppliedLengths
                : parallelSides || (context.has('generator', Area.Triangle) && suppliedLengths);
            if (!measured || !context.has('target', drawing)) return false;
            return !context.has('view', Scope.PhysicalRuler)
                || (context.has('target', Scope.PhysicalRuler) && context.has('target', instrument));
        }
    };
}
