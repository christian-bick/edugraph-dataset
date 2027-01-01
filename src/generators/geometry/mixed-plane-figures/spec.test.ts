import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {spec as mixedArea} from '../../../visuals/views/measurement/measure-mixed-area/spec.ts';
import {MixedPlaneFiguresGeneratorSchema, spec} from './spec.ts';

it.each([
    [[Scope.IntegerNumbers], 'step'], [[Area.Triangle, Scope.IntegerNumbers], 'roof'],
    [[Area.HalfCircle, Area.Pi, Scope.RealNumbers], 'cap'],
    [[Area.Triangle, Area.HalfCircle, Area.Pi, Scope.RealNumbers], 'roof-and-cap']
] as const)('has one exact figure profile for %s', (labels, figure) => {
    expect(extractConfig(MixedPlaneFiguresGeneratorSchema, [...labels]).config).toEqual({figure});
});

it('keeps rectangle-only area targets out of the mixed area view', () => {
    function plan(...components: string[]) {
        const targetLabels = [Area.Addition, Area.AreaCalculation, Area.Rectangle, Area.ShapeDecomposition,
            Ability.ProcedureExecution, Ability.VisualDecomposition, ...components];
        return planCompatibility({
            identity: {targetId: 'mixed-area-scope', generatorId: spec.generatorId, viewId: mixedArea.viewId},
            targetLabels, generatorLabels: spec.generalLabels, viewLabels: mixedArea.generalLabels,
            fields: normalizeSchemaChoices(MixedPlaneFiguresGeneratorSchema, targetLabels, 'generator'),
            viewRules: mixedArea.compatibility
        });
    }
    expect(plan().supported).toBe(false);
    expect(plan(Area.Triangle).supported).toBe(true);
    expect(plan(Area.HalfCircle, Area.Pi).supported).toBe(true);
});
