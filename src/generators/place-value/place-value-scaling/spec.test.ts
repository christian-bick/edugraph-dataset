import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {createGenerationSelectionReceipt} from '../../../lib/compatibility.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw, resolvePlannedConfigurations} from '../../../lib/planned-generation.ts';
import {getRandomState, setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices, resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig, findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {spec as viewSpec} from '../../../visuals/views/place-value/place-value-scaling/spec.ts';
import {PlaceValueScalingGenerator} from './generator.ts';
import {PlaceValueScalingGeneratorSchema as schema, type PlaceValueScalingGeneratorConfig, spec, scalingProfiles} from './spec.ts';

describe('PlaceValueScalingGenerator spec integration', () => {
    const generator = new PlaceValueScalingGenerator();
    it('declares binary scaling independently of passive numeral glyphs', () => {
        expect(spec.generalLabels).toEqual(expect.arrayContaining([Scope.TwoOperands,
            Scope.NumbersWithoutZero, Scope.NumbersSmaller1000000, Scope.IntegerDividend, Scope.IntegerDivisor, Scope.TwoDigitDivisor]));
        expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
        expect(normalizeSchemaChoices(schema, [], 'generator')[0]!.alternatives).toHaveLength(5);
    });
    it.each(scalingProfiles)('resolves %j with a truthful width before generation', (labels, profile) => {
        const direct = extractConfig(schema, [...labels]);
        const planned = resolveSchemaChoices(schema, [...labels], {profile: labels});
        expect(direct.config).toEqual({profile});
        expect(planned.config).toEqual(direct.config);
        for (let seed = 0; seed < 40; seed++) {
            setSeed(seed);
            const {data} = generator.generate(direct.config);
            const operands = [data.leftPlace.value, data.rightPlace.value, data.scaleFactor];
            expect(direct.resolvedLabels).toContain([Scope.TwoDigitDividend, Scope.ThreeDigitDividend,
                Scope.FourDigitDividend, Scope.MultipleDigitDividend][Math.min(5, String(data.leftPlace.value).length) - 2]);
            expect(profile.largestDigits === 'five-or-more' ? String(Math.max(...operands)).length >= 5
                : String(Math.max(...operands)).length === profile.largestDigits).toBe(true);
            expect(Math.min(...operands)).toBeGreaterThanOrEqual(profile.range.min);
            expect(Math.min(...operands)).toBeLessThan(profile.range.minimumBelow);
        }
    });
    it('keeps the real Grade4 lineage and every refined profile replayable', () => {
        const target = {id: '4.NBT.A.1-adjacent-place-scaling~a9dfbf88', labels: [
            Area.PlaceValue, Area.ProportionalScaling, Area.Multiplication, Area.Division,
            Scope.Base10, Scope.NumbersSmaller1000000, ...viewSpec.generalLabels]};
        const match = planModelCompatibility(target,
            {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec},
            {viewId: viewSpec.viewId, generalLabels: viewSpec.generalLabels, schema: {}, spec: viewSpec});
        if (!match.supported) throw new Error(match.reason);
        const enumeration = enumerateDependencyAuditSelections(match.plan);
        expect(enumeration.status).toBe('complete');
        expect(enumeration.selections).toHaveLength(5);
        const widths = new Set<number | string>(), floors = new Set<number>();
        for (const selection of enumeration.selections) {
            const sampleKey = `${target.id}#${spec.generatorId}#${viewSpec.viewId}#train#question#inst:0`;
            const input = {generator, generatorSchema: schema, generatorSpec: spec, viewSchema: {}, viewSpec,
                plan: match.plan, sampleKey, seed: 37, attempt: 1,
                replay: {version: 1 as const, sampleKey, seed: 37, attempt: 1,
                    selection: createGenerationSelectionReceipt(match.plan, selection.choices)}};
            const resolved = resolvePlannedConfigurations(input);
            const config: PlaceValueScalingGeneratorConfig = resolved.generatorConfig;
            const profile = config.profile!;
            widths.add(profile.largestDigits); floors.add(profile.range.min);
            expect(resolved.labels).toContain(Scope.TwoOperands);
            const draw = generatePlannedDraw(input), state = getRandomState();
            expect(generatePlannedDraw(input)).toEqual(draw);
            expect(getRandomState()).toEqual(state);
            expect(profile.largestDigits === 'five-or-more' ? String(draw.stub!.data.leftPlace.value).length >= 5
                : String(draw.stub!.data.leftPlace.value).length === profile.largestDigits).toBe(true);
        }
        expect(widths).toEqual(new Set([2, 3, 4, 'five-or-more']));
        expect(floors).toEqual(new Set([0, 5, 10]));
    });
});
