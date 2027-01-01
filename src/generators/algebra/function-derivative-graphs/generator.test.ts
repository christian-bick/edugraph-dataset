import {expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import {isFunctionDerivativeGraphProblem} from '../../../types/function-derivative-graph-problems.ts';
import {FunctionDerivativeGraphsGenerator} from './generator.ts';

const source = new FunctionDerivativeGraphsGenerator();

it.each(['derivative', 'primitive'] as const)('certifies the actual graph slopes and exact zeros for %s', task => {
    const orientations = new Set<number>();
    const anchors = new Set<boolean>();
    for (let seed = 0; seed < 80; seed++) {
        setSeed(seed);
        const {data} = source.generate({task});
        expect(isFunctionDerivativeGraphProblem(data)).toBe(true);
        expect(data.task).toBe(task);
        expect(Boolean(data.slopeChange)).toBe(task === 'derivative');
        for (const [index, segment] of data.functionGraph.entries()) {
            const {start, end, control} = segment;
            const derivative = data.derivativeGraph[index < 2 ? 0 : 1];
            const slope = (x: number) => derivative.start.y + (x - derivative.start.x) * (derivative.end.y - derivative.start.y) / 3;
            expect((control!.y - start.y) / (control!.x - start.x)).toBe(slope(start.x));
            expect((end.y - control!.y) / (end.x - control!.x)).toBe(slope(end.x));
            if (index > 0) expect(start).toEqual(data.functionGraph[index - 1]!.end);
        }
        expect(data.derivativeZeros).toEqual([data.functionGraph[0]!.end.x, data.functionGraph[2]!.end.x]);
        orientations.add(Math.sign(data.slopes[0]));
        anchors.add(data.anchored);
    }
    expect(orientations).toEqual(new Set([-1, 1]));
    expect(anchors).toEqual(new Set(task === 'primitive' ? [false, true] : [false]));
});

it('rejects invalid graph data and unsupported tasks', () => {
    expect(() => source.generate({})).toThrow('task');
    expect(() => source.generate({task: 'unsupported' as never})).toThrow('function graph relationship');
    const {data} = source.generate({task: 'derivative'});
    expect(isFunctionDerivativeGraphProblem({...data, slopeChange: null})).toBe(false);
    expect(isFunctionDerivativeGraphProblem({...data, derivativeZeros: [0, 0]})).toBe(false);
});
