import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {SolidModelPartsGenerator} from './generator.ts';
import {SolidModelPartsGeneratorSchema as schema, spec} from './spec.ts';

const constructionProfiles = [
    ['boundary', [Area.RectangularPrism]],
    ['filled', [Area.Cube]]
] as const;

describe('solid model part scopes', () => {
    it.each(constructionProfiles)('selects %s by its part geometry independently of learner action and tool medium', (construction, labels) => {
        const generator = new SolidModelPartsGenerator();
        const draw = (request: readonly string[]) => {
            const selected = normalizeSchemaChoices(schema, request, 'generator')[0]!.alternatives;
            expect(selected).toHaveLength(1);
            const {config, resolvedLabels} = resolveSchemaChoices(schema, request, {parts: selected[0]!.labels});
            setSeed('solid-model-profile');
            return {data: generator.generate(config).data, labels: resolvedLabels};
        };
        const baseline = draw(labels);
        const exercised = draw([...labels, Ability.SpatialGeneration, Scope.PhysicalGeometry]);
        expect(baseline.data.construction).toBe(construction);
        expect(exercised).toEqual(baseline);
        expect(exercised.labels).toEqual(expect.arrayContaining([...labels]));
        expect(exercised.labels).not.toContain(Scope.PhysicalGeometry);
        expect(spec.generalLabels).toEqual([Area.ShapeSynthesis, Scope.ThreeDimensional]);
    });
});
