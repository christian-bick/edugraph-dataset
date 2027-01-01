import {random} from '../../../lib/random.ts';
import type {FixedProductQuantityProblem} from '../../../types/fixed-product-quantity.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {makeSignedRational} from '../../number/signed-rational-helpers.ts';
import {type FixedProductQuantitiesGeneratorConfig, FixedProductQuantitiesGeneratorSchema} from './spec.ts';

const routeFrames = [
    [72, 24, 18], [90, 30, 18], [120, 40, 48], [135, 45, 30],
    [150, 30, 60], [168, 42, 48], [180, 60, 45], [240, 40, 60]
] as const;

export class FixedProductQuantitiesGenerator implements ProblemGenerator<FixedProductQuantityProblem, FixedProductQuantitiesGeneratorConfig> {
    type = 'arithmetic' as const;
    schema = FixedProductQuantitiesGeneratorSchema;

    generate(): ProblemStub<FixedProductQuantityProblem> {
        const [distance, originalSpeed, newSpeed] = routeFrames[Math.floor(random() * routeFrames.length)]!;
        return {data: {kind: 'fixed-product-quantity', originalSpeed, newSpeed, distance,
            originalTime: makeSignedRational(distance, originalSpeed), newTime: makeSignedRational(distance, newSpeed)}};
    }
}
