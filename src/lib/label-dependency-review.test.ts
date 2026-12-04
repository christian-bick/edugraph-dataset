import {describe, expect, it} from 'vitest';
import {Area, Scope, bundledContext} from 'edugraph-ts/generated';
import {labelLensRegistry} from './label-lenses.ts';
import {labelDependencies} from '../validation/label-dependencies.ts';
import {labelDependencyActivation} from '../validation/label-dependency-activation.ts';
import {buildLabelDependencyReview, embedLabelDependencyReview} from './label-dependency-review.ts';

const template = '<main>Authored review</main>\n<!-- label-dependency-review:start -->\nold data\n<!-- label-dependency-review:end -->\n<footer>Preserved</footer>';

describe('source-derived dependency review', () => {
    it('retains exact relation selectors, qualifiers, activation and exemptions', () => {
        const data = buildLabelDependencyReview();
        expect(data.graph).toEqual(labelDependencies);
        expect(data.activation).toEqual(labelDependencyActivation);
        expect(data.activation.exemptions).toEqual(labelDependencyActivation.exemptions);
        expect(data.lenses).toEqual(labelLensRegistry.snapshot);
        expect(data.lenses).not.toBe(labelLensRegistry.snapshot);
        expect(data.lensPolicyHash).toBe(labelLensRegistry.policyHash);
        expect(data.graph.relations.some(relation => relation.inputs.some(input => input.within))).toBe(true);
        expect(data.entities.find(entity => entity.iri === Scope.IntegerNumbers)?.definitions)
            .toEqual(bundledContext.lookupDescriptor(Scope.IntegerNumbers)!.definitions);
        expect(data.entities.map(entity => entity.iri)).toContain(Area.FormalMathematics);
        expect(data.entities.map(entity => entity.iri)).toContain(Scope.DecimalNumbers);
        expect(buildLabelDependencyReview().sourceHash).toBe(data.sourceHash);
    });

    it('includes required witness roots even when they are not other graph endpoints', () => {
        const activation = structuredClone(labelDependencyActivation);
        const data = buildLabelDependencyReview({activation: {...activation,
            context: {...activation.context, anyAreasWithin: [Area.Inequality]}}});
        expect(data.activation.context.anyAreasWithin).toEqual([Area.Inequality]);
        expect(data.entities.map(entity => entity.iri)).toContain(Area.Inequality);
        expect(data.sourceHash).not.toBe(buildLabelDependencyReview().sourceHash);
        expect(activation.context.anyAreasWithin).toEqual([Area.Arithmetic, Area.IntuitiveMathematics]);
    });

    it('records output alternatives without turning them into conjunctive requirements', () => {
        const data = buildLabelDependencyReview();
        const outputs = data.graph.relations.filter(relation => relation.ruleId === 'LD-FRACTION-01')
            .flatMap(relation => relation.outputs);
        expect(outputs).toEqual([{labels: [Scope.ProperFractions, Scope.ImproperFractions]}]);
        expect(data.graph.relations.some(relation => relation.inputs.some(input =>
            'root' in input.selection && input.selection.root === Scope.OperandCardinality)
            && relation.outputs.some(output => 'root' in output && output.root === Scope.OperandCardinality))).toBe(true);
    });

    it('copies authored data and binds changes to its source identity', () => {
        const data = buildLabelDependencyReview();
        const graph = {...data.graph, entities: [...data.graph.entities, Scope.OddNumbers]};
        const changed = buildLabelDependencyReview({graph, activation: data.activation});
        expect(changed.sourceHash).not.toBe(data.sourceHash);
        expect(changed.graph).not.toBe(graph);
        expect(labelDependencies.entities).not.toContain(Scope.OddNumbers);
    });

    it('rejects an unknown entity instead of inventing a display definition', () => {
        expect(() => buildLabelDependencyReview({context: {lookupDescriptor: () => undefined}}))
            .toThrow('unknown ontology entity');
    });

    it.each(['\n', '\r\n'])('updates only the owned block and is idempotent with %j endings', newline => {
        const html = template.replace(/\n/g, newline);
        const data = buildLabelDependencyReview();
        const updated = embedLabelDependencyReview(html, data);
        expect(updated.startsWith(`<main>Authored review</main>${newline}`)).toBe(true);
        expect(updated.endsWith(`${newline}<footer>Preserved</footer>`)).toBe(true);
        expect(updated).not.toContain('old data');
        const serialized = updated.match(/type="application\/json">\s*([\s\S]*?)\s*<\/script>/)![1]!;
        expect(JSON.parse(serialized)).toEqual(data);
        expect(embedLabelDependencyReview(updated, data)).toBe(updated);
    });

    it('escapes markup and JavaScript separators inside the embedded JSON', () => {
        const data = buildLabelDependencyReview();
        data.entities[0]!.definitions = ['</script><p>unsafe</p>\u2028\u2029'];
        const updated = embedLabelDependencyReview(template, data);
        expect(updated.match(/<\/script>/g)).toHaveLength(1);
        expect(updated).toContain('\\u003c/script>');
        expect(updated).toContain('\\u2028\\u2029');
        expect(updated).not.toContain('\u2028');
    });

    it.each([
        '', template.replace('<!-- label-dependency-review:end -->', ''),
        template + '<!-- label-dependency-review:start -->',
        '<!-- label-dependency-review:end --><!-- label-dependency-review:start -->'
    ])('rejects ambiguous or missing block boundaries', html => {
        expect(() => embedLabelDependencyReview(html, buildLabelDependencyReview()))
            .toThrow('one ordered pair');
    });
});
