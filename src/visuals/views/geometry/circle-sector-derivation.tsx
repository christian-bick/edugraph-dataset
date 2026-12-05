import type {CircleMeasureRelationProblem} from '../../../types/problems.ts';
import {exactNumericValue} from '../operations/numerical-power-expression-format.tsx';
import {CircleCard} from './circle-measure-presentation.tsx';

const radius = 70;
const fill = ['#dbeafe', '#bae6fd'] as const;

function Sectors({count}: {count: number}) {
    const step = 2 * Math.PI / count;
    const edge = (angle: number): string => `${90 + radius * Math.cos(angle)},${90 + radius * Math.sin(angle)}`;
    return <svg viewBox="0 0 180 180" width="180" height="180" className="mx-auto block" role="img" aria-label={`Circle split into ${count} equal sectors`}>
        {Array.from({length: count}, (_, index) => <path key={index} d={`M90,90 L${edge(index * step)} A${radius},${radius} 0 0 1 ${edge((index + 1) * step)} Z`}
            fill={fill[index % 2]} stroke="#1e3a8a" strokeWidth="1.2" />)}
    </svg>;
}

function RearrangedSectors({count}: {count: number}) {
    const halfWidth = radius * Math.sin(Math.PI / count);
    const rowHeight = radius * Math.cos(Math.PI / count);
    return <svg viewBox="0 0 300 115" width="300" height="115" className="mx-auto block max-w-full" role="img" aria-label={`${count} equal sectors alternate in a row`}>
        {Array.from({length: count}, (_, index) => {
            const x = 34 + index * halfWidth;
            const down = index % 2 === 0;
            const pointY = down ? 18 : 18 + rowHeight;
            const arcY = down ? 18 + rowHeight : 18;
            return <path key={index} d={`M${x},${pointY} L${x - halfWidth},${arcY} A${radius},${radius} 0 0 ${down ? 0 : 1} ${x + halfWidth},${arcY} Z`}
                fill={fill[index % 2]} stroke="#1e3a8a" strokeWidth="1.2" />;
        })}
    </svg>;
}

export function CircleMeasureDerivationBody({data, isSolutionView}: {data: CircleMeasureRelationProblem; isSolutionView: boolean}) {
    const given = exactNumericValue(data[data.dimension]);
    return <CircleCard title="Relate circle area and circumference">
        <p>A circular {data.site} has a {data.dimension} of {given} m. Let <i>r</i> be its radius and <i>C</i> its circumference.</p>
        <p>Cut the circle into equal sectors. Rearrange the sectors in one row with their tips alternating up and down.</p>
        {!isSolutionView ? <>
            <Sectors count={8} />
            <p>Sketch the arrangement. As the sectors get narrower, what shape does it approach? Use its base and height to explain the circle area formula.</p>
        </> : <section className="space-y-4" data-role="sector-rearrangement-solution">
            <div className="grid grid-cols-2 items-center gap-4 rounded-lg border border-slate-200 p-3">
                <div><p className="text-center font-semibold">8 equal sectors</p><Sectors count={8} /></div>
                <div><p className="text-center font-semibold">8 sectors rearranged</p><RearrangedSectors count={8} /></div>
                <div><p className="text-center font-semibold">16 equal sectors</p><Sectors count={16} /></div>
                <div><p className="text-center font-semibold">16 sectors rearranged</p><RearrangedSectors count={16} /></div>
            </div>
            <p>The sectors keep the same total area. Half of the circumference lies along each scalloped edge. With narrower sectors, the row approaches a rectangle with base <i>C</i>/2 and height <i>r</i>.</p>
            <p className="rounded-lg bg-emerald-50 p-4 text-xl font-semibold">A = (C/2)r = (2πr/2)r = πr²</p>
        </section>}
    </CircleCard>;
}
