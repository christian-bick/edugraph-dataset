import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import {BivariateCategoricalDataGenerator} from '../../../generators/statistics/bivariate-categorical-data/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import {isEventTable, tableEventCell} from '../../../types/problem-guards/categorical-event-sample.ts';
import {TwoWayTableConditionalEstimate,TwoWayTableIndependenceTest} from './two-way-event-tasks.tsx';
const generator = new BivariateCategoricalDataGenerator();
it('distinguishes a finite-record independence criterion from an estimated population probability in both table directions', () => {
    const status = new Set<boolean>(), direction = new Set<string>();
    for (let seed=0; seed<20; seed++) {
        setSeed(seed);
        const {data} = generator.generate({measure:'independence'});
        const s = data.eventSample!, [r,c] = tableEventCell(data,s.group), byRow = data.conditional.orientation === 'row';
        const condition = byRow ? data.row.levels[r] : data.column.levels[c], event = byRow ? data.column.levels[c] : data.row.levels[r];
        const iq = renderToStaticMarkup(<TwoWayTableIndependenceTest data={data} answer={false}/>);
        const ia = renderToStaticMarkup(<TwoWayTableIndependenceTest data={data} answer/>);
        expect(iq).toContain('uniformly at random');
        expect(iq).not.toContain('The quantities are');
        expect(ia).toContain(s.independent ? 'A and B are independent' : 'A and B are dependent');
        expect(ia).toContain('P(A)P(B)');
        const cq = renderToStaticMarkup(<TwoWayTableConditionalEstimate data={data} answer={false}/>);
        const ca = renderToStaticMarkup(<TwoWayTableConditionalEstimate data={data} answer/>);
        expect(cq).toContain('simple random sample');
        expect(cq).toContain('“'+event+'” given “'+condition+'”');
        expect(cq).not.toContain('observed conditional relative frequency is');
        expect(ca).toContain('Condition on the '+data.conditional.orientation);
        expect(ca).toContain(data.counts[r][c]+'/'+data.conditional.denominators[s.group]);
        expect(ca).toContain('from this school');
        status.add(s.independent); direction.add(data.conditional.orientation);
        expect(isEventTable({...data,eventSample:{...s,independent:!s.independent}})).toBe(false);
    }
    expect(status.size).toBe(2); expect(direction.size).toBe(2);
});
it.each(['counts','relative','conditional'] as const)('can pose either event model explicitly on the existing %s payload', measure => {
    const {data} = generator.generate({measure});
    expect(data.eventSample).toBeUndefined();
    expect(isEventTable(data)).toBe(true);
    expect(renderToStaticMarkup(<TwoWayTableIndependenceTest data={data} answer/>)).toContain('uniform selection');
    expect(renderToStaticMarkup(<TwoWayTableConditionalEstimate data={data} answer/>)).toContain('Suppose a school');
});
