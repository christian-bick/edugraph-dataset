import {Ability, Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {generateWithLabels} from '../../../lib/utils.ts';
import {isFiniteChoiceProduct} from '../../../types/problem-guards/finite-choice-product.ts';
import {FiniteChoiceProductsGenerator} from './generator.ts';
import {spec} from './spec.ts';

it('supplies the complete finite set and cardinality while leaving the learner action to the view', () => {
    const areas = [Area.ExhaustiveEnumeration, Area.FiniteSetCardinality];
    const generator = new FiniteChoiceProductsGenerator();
    setSeed(12);
    const mathematical = generateWithLabels(generator, areas);
    setSeed(12);
    const visualCounting = generateWithLabels(generator, [...areas, Ability.ProcedureExecution, Ability.VisualArticulation]);
    expect(spec.generalLabels).toEqual(expect.arrayContaining(areas));
    expect(visualCounting).toEqual(mathematical);
    expect(isFiniteChoiceProduct(visualCounting?.data)).toBe(true);
});
