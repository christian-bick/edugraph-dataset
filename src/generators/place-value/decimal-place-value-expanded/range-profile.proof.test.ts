import {Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {createCanonicalNumericRange, hasCanonicalRangeWitness} from '../../../lib/canonical-numeric-range.ts';
import {createGenerationSelectionReceipt} from '../../../lib/compatibility.ts';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {generatePlannedDraw, resolvePlannedConfigurations} from '../../../lib/planned-generation.ts';
import {getRandomState} from '../../../lib/random.ts';
import {resolveSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {spec as viewSpec, NumbersDecimalExpandedFormViewSchema as viewSchema} from '../../../visuals/views/numbers/numbers-decimal-expanded-form/spec.ts';
import {DecimalPlaceValueExpandedGenerator} from './generator.ts';
import {expandedNumberProfiles, expandedRangePairs} from './range-profile.ts';
import {DecimalPlaceValueExpandedGeneratorSchema as schema, type DecimalPlaceValueExpandedGeneratorConfig, spec} from './spec.ts';

describe('decimal-place-value-expanded range configurations', () => {
    it.each(expandedNumberProfiles)('resolves $labels identically in direct and planned paths', ({labels, value}) => {
        const direct = extractConfig(schema, labels), planned = resolveSchemaChoices(schema, labels, {numberProfile: labels});
        expect(planned).toEqual(direct);
        expect(direct.config).toEqual({numberProfile: value});
        const data = new DecimalPlaceValueExpandedGenerator().generate(direct.config)!.data;
        expect(hasCanonicalRangeWitness([data.valueInThousandths / 1000, ...data.sumTerms.flatMap(term => [term.digit, term.unitNumerator / term.unitDenominator, term.contributionInThousandths / 1000])], value.range)).toBe(true);
    });

    it('retains every broad-source range choice and current receipt replay', () => {
        const target = {id: 'decimal-range', labels: [...spec.generalLabels, ...viewSpec.generalLabels]};
        const match = planModelCompatibility(target,
            {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec},
            {viewId: viewSpec.viewId, generalLabels: viewSpec.generalLabels, schema: viewSchema, spec: viewSpec});
        expect(match.supported).toBe(true);
        if (!match.supported) throw new Error(match.reason);
        const enumeration = enumerateDependencyAuditSelections(match.plan);
        expect(enumeration.status).toBe('complete');
        expect(enumeration.selections).toHaveLength(10);
        const alternatives = match.plan.domains.find(domain => domain.field === 'numberProfile')!.alternatives;
        for (const [label] of expandedRangePairs) {
            const band = alternatives.filter(choice => choice.labels.includes(label));
            expect(band.reduce((sum, choice) => sum + choice.weight!, 0)).toBeCloseTo(1, 14);
        }
        const uppers = new Set<number>();
        for (const selection of enumeration.selections) {
            const sampleKey = `${target.id}#${spec.generatorId}#${viewSpec.viewId}#train#question#inst:0`;
            const input = {generator: new DecimalPlaceValueExpandedGenerator(), generatorSchema: schema,
                generatorSpec: spec, viewSchema, viewSpec, plan: match.plan, sampleKey, seed: 29, attempt: 1,
                replay: {version: 1 as const, sampleKey, seed: 29, attempt: 1,
                    selection: createGenerationSelectionReceipt(match.plan, selection.choices)}};
            const resolved = resolvePlannedConfigurations(input), draw = generatePlannedDraw(input), state = getRandomState();
            const config: DecimalPlaceValueExpandedGeneratorConfig = resolved.generatorConfig;
            const range = config.numberProfile?.range;
            if (!range) throw new Error('The planned expanded-decimal selection must resolve a range.');
            expect(range).toEqual(createCanonicalNumericRange(range.max));
            uppers.add(range.max);
            expect(draw.stub).not.toBeNull();
            expect(generatePlannedDraw(input)).toEqual(draw);
            expect(getRandomState()).toBe(state);
        }
        expect(uppers).toEqual(new Set([5, 10, 20, 100, 120, 1000]));
    });

    it.each([Scope.CommonDenominator, Scope.RelatedFractions])('does not use a written place unit to meet %s', relation => {
        const target = {id: 'expanded-term-relation', labels: [...spec.generalLabels, ...viewSpec.generalLabels, relation]};
        const match = planModelCompatibility(target, {...spec, spec, schema},
            {...viewSpec, spec: viewSpec, schema: viewSchema});
        expect(match.supported).toBe(false);
    });

    it('rejects ambiguous bounds and leaves absent bounds to schema fallback', () => {
        expect(schema.numberProfile[1]([])).toBeUndefined();
        expect(() => schema.numberProfile[1](expandedRangePairs.slice(0, 2).map(([label]) => label)))
            .toThrow(/Unsupported exact label combination/);
        expect([5, 10, 20, 100, 120, 1000]).toContain(extractConfig(schema, []).config.numberProfile!.range.max);
    });
});
