import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {FigureMeasurementScenesGeneratorSchema as schema} from './spec.ts';

const ratios = [[Area.Sine, 'sine'], [Area.Cosine, 'cosine'], [Area.Tangent, 'tangent']] as const;
const cases = [
    [[Area.LengthCalculation, Area.PythagoreanTheorem], {method: 'pythagorean', goal: 'length'}],
    [[Area.LengthCalculation, Area.SimilarityRelation], {method: 'similarity', goal: 'length'}],
    [[Area.AngleCalculation, Area.SimilarityRelation], {method: 'similarity', goal: 'angle'}],
    ...ratios.flatMap(([label, ratio]) => [
        [[Area.LengthCalculation, label, Area.RightTriangle], {method: 'trigonometry', ratio, goal: 'length'}],
        [[Area.AngleCalculation, label, Area.RightTriangle], {method: 'trigonometry', ratio, goal: 'angle'}]
    ] as const)
] as const;

it.each(cases)('resolves one construction and derivation profile for %s', (labels, scene) => {
    const [domain] = normalizeSchemaChoices(schema, labels, 'generator');
    expect(domain?.alternatives).toHaveLength(1);
    expect(resolveSchemaChoices(schema, labels, {scene: domain!.alternatives[0]!.labels}).config).toEqual({scene});
});
