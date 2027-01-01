import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {findSchemaFallbackContractIssues, generateWithLabels} from '../../../lib/utils.ts';
import {spec as esa} from '../../../spec/kmk/secondary-esa.ts';
import {spec as msa} from '../../../spec/kmk/secondary-msa.ts';
import {isDimensionedSolidModelProblem} from '../../../types/problem-guards/dimensioned-solid-model.ts';
import {AssembleSpecifiedSolidViewSchema} from '../../../visuals/views/shape/assemble-specified-solid/spec.ts';
import {DimensionedSolidModelsGenerator} from './generator.ts';
import {DimensionedSolidModelsGeneratorSchema} from './spec.ts';

it('resolves each exact authored family independently of medium and learner task', () => {
    const targets = [...esa, ...msa].filter(({id}) => id.includes('-construct-model~') || id.includes('-identify-model~'));
    expect(targets).toHaveLength(12);
    expect(findSchemaFallbackContractIssues(DimensionedSolidModelsGeneratorSchema)).toEqual([]);
    expect(findSchemaFallbackContractIssues(AssembleSpecifiedSolidViewSchema)).toEqual([]);
    for (const {id, labels} of targets) {
        const draw = generateWithLabels(new DimensionedSolidModelsGenerator(), labels);
        expect(isDimensionedSolidModelProblem(draw?.data)).toBe(true);
        expect(draw?.data.solidKind.endsWith(labels.includes(Area.Prism) ? 'prism' : 'pyramid')).toBe(true);
        if (id.includes('-construct-model~')) {
            expect(AssembleSpecifiedSolidViewSchema.medium[1](labels)).toBe(labels.includes(Scope.GeometrySticks) ? 'sticks' : 'digital');
        }
    }
});
