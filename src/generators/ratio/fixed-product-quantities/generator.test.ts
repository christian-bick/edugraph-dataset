import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isFixedProductQuantity} from '../../../types/problem-guards/fixed-product-quantity.ts';
import {FixedProductQuantitiesGenerator} from './generator.ts';

it('varies the route, maintains an exact product and samples faster and slower return journeys', () => {
    const generator = new FixedProductQuantitiesGenerator();
    const changes = new Set<number>();
    const routes = new Set<number>();
    for (let seed = 0; seed < 100; seed++) {
        setSeed(seed);
        const {data} = generator.generate();
        expect(isFixedProductQuantity(data)).toBe(true);
        expect(isFixedProductQuantity({...data, distance: data.distance + 1})).toBe(false);
        expect(isFixedProductQuantity({...data, newSpeed: 0})).toBe(false);
        const actualTimeChange = Math.sign(data.newTime.numerator / data.newTime.denominator - data.originalTime.numerator / data.originalTime.denominator);
        expect(actualTimeChange).toBe(Math.sign(data.originalSpeed - data.newSpeed));
        changes.add(actualTimeChange);
        routes.add(data.distance);
        setSeed(seed);
        expect(generator.generate().data).toEqual(data);
    }
    expect(changes).toEqual(new Set([-1, 1]));
    expect(routes.size).toBe(8);
});
