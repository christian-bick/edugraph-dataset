import {Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {resolveDependencyAuditAnnotation} from '../../../lib/label-dependency-annotation-resolution.ts';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {getRandomState, setSeed, withoutRandomness} from '../../../lib/random.ts';
import {hasStaticResolution} from '../../../lib/static-resolvers.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {ArithmeticPatternsGeneratorSchema as schema, resolveOperation, resolveRange, spec} from './spec.ts';

describe('arithmetic-patterns static annotation proof', () => {
    it('proves one entropy-free configuration and exact inferred counts for every admitted binding', () => {
        expect(schema.operation[1]).toBe(resolveOperation);
        expect(schema.range[1]).toBe(resolveRange);
        expect(hasStaticResolution(resolveOperation)).toBe(true);
        expect(hasStaticResolution(resolveRange)).toBe(true);
        const model = {generatorId: spec.generatorId, generalLabels: spec.generalLabels, schema, spec};
        const view = {viewId: 'neutral', generalLabels: [], schema: {}, spec: {viewId: 'neutral', generalLabels: []}};
        // Boolean law fields are request-driven: enumerate each supported request,
        // including absent laws, rather than treating an empty target as all laws.
        const bindings = [Area.Addition, Area.Multiplication].flatMap(operation =>
            [undefined, Area.CommutativeLaw, Area.AssociativeLaw, Area.DistributiveLaw].flatMap(law => {
                const labels = [operation, ...(law ? [law] : [])];
                const admitted = planModelCompatibility({id: `pattern-${operation}-${law}`, labels}, model, view);
                if (!admitted.supported) {
                    expect(operation).toBe(Area.Addition);
                    expect(law).toBe(Area.DistributiveLaw);
                    return [];
                }
                const enumerated = enumerateDependencyAuditSelections(admitted.plan);
                expect(enumerated.status).toBe('complete');
                return enumerated.selections.map(selection => ({plan: admitted.plan, selection}));
            }));
        // A no-law request can also admit the separately declared distributive
        // profile, so count unique mathematical configurations, not requests.
        const configurations = new Set<string>();
        for (const [index, {plan, selection}] of bindings.entries()) {
            const original = structuredClone(selection);
            const expected = extractConfig(schema, selection.labels).config;
            configurations.add(JSON.stringify(expected));
            const inferred = selection.labels.includes(Area.DistributiveLaw) ? [Scope.ThreeOperands, Scope.FourOperands]
                : selection.labels.includes(Area.AssociativeLaw) ? [Scope.ThreeOperands] : [];
            let previous: ReturnType<typeof resolveDependencyAuditAnnotation> | undefined;
            for (const seed of [1, 987]) {
                setSeed(seed);
                const state = getRandomState();
                expect(withoutRandomness(() => resolveOperation(selection.labels))).toBe(expected.operation);
                expect(withoutRandomness(() => resolveRange(selection.labels))).toEqual(expected.range);
                const resolved = resolveDependencyAuditAnnotation({id: `pattern-${index}`, plan,
                    selection, generator: model, view});
                expect(resolved.annotationResolution).toMatchObject({status: 'exhaustive', outcome: {
                    configurations: {generator: expected}, inferredLabels: expect.arrayContaining(inferred)
                }});
                if (resolved.annotationResolution.status !== 'exhaustive') throw new Error('Expected exhaustive configuration proof.');
                expect(new Set(resolved.annotationResolution.outcome.inferredLabels)).toEqual(new Set(inferred));
                expect(getRandomState()).toBe(state);
                expect(selection).toEqual(original);
                if (previous) expect(resolved).toEqual(previous);
                previous = resolved;
            }
        }
        expect(configurations.size).toBe(20);
    });
});
