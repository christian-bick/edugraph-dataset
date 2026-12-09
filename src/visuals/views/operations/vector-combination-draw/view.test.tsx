import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import producer from '../../../../generators/geometry/geometric-vector-pair/generator.ts';
import {setSeed} from '../../../../lib/random.ts';
import {VectorCombinationDrawTask} from '../geometric-vector-tasks.tsx';

it.each(['parallelogram', 'head-to-tail', 'difference'] as const)(
    'keeps the %s labels away from the arrows and shows the green resultant with its directed endpoints', construction => {
        setSeed(186555961);
        const {data} = producer.generate({construction});
        expect([data.first.angle, data.second.angle]).toEqual([120, 210]);
        const render = (answer: boolean) => renderToStaticMarkup(<VectorCombinationDrawTask data={data} answer={answer}/>);
        const question = render(false);
        const result = construction === 'difference' ? 'v − w' : 'v + w';
        expect(question).not.toContain(`<title>${result}</title>`);
        const solution = render(true);
        const [diagram, legend] = solution.split('<figcaption>');
        expect(diagram).not.toContain('<text');
        const arrows = new Map([...diagram.matchAll(/<g><title>([^<]+)<\/title><line x1="([^"]+)" y1="([^"]+)" x2="([^"]+)" y2="([^"]+)" stroke="([^"]+)"([^>]*)>/g)]
            .map(([, label, x1, y1, x2, y2, stroke, attributes]) => [label, {start: [x1, y1], end: [x2, y2], stroke, attributes}]));
        for (const label of arrows.keys()) expect(legend).toContain(`</svg>${label}</li>`);
        const v = arrows.get('v')!, w = arrows.get('w')!, resultant = arrows.get(result)!;
        expect(resultant.stroke).toBe('#15803d');
        expect(resultant.start).toEqual(construction === 'difference' ? w.end : v.start);
        if (construction === 'difference') {
            expect(resultant.end).toEqual(v.end);
        } else {
            const translated = arrows.get('translated w')!;
            expect(translated.start).toEqual(v.end);
            expect(translated.end).toEqual(resultant.end);
            expect(translated.stroke).toBe(w.stroke);
            expect(translated.attributes).toContain('stroke-dasharray');
            if (construction === 'parallelogram') {
                const other = arrows.get('translated v')!;
                expect(other.start).toEqual(w.end);
                expect(other.end).toEqual(resultant.end);
                expect(other.stroke).toBe(v.stroke);
                expect(other.attributes).toContain('stroke-dasharray');
            }
        }
    });
