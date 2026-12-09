import type {PyramidVolumeProblem} from '../../../types/problems.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';

type Props = {data: PyramidVolumeProblem; answer: boolean; story?: boolean; inverse?: boolean};

function PyramidDiagram({data, baseKnown, heightKnown}: {
    data: PyramidVolumeProblem; baseKnown: boolean; heightKnown: boolean;
}) {
    const triangular = data.base === 'right-triangle';
    const base = triangular ? ['66,171', '247,171', '125,117'] : ['66,171', '247,171', '306,117', '125,117'];
    const apex = triangular ? '146,21' : '184,21';
    const foot = triangular ? '146,153' : '184,144';
    const [footX, footY] = foot.split(',').map(Number) as [number, number];
    return <svg viewBox="0 0 360 207" className="w-[430px] max-w-full" role="img"
        aria-label="Pyramid with a perpendicular altitude to the base">
        <polygon points={base.join(' ')} fill="#dbeafe" stroke="#1e40af" strokeWidth="2" />
        {base.map(point => <path key={point} d={`M ${apex} L ${point}`} fill="none" stroke="#1e40af" strokeWidth="2" />)}
        <path d={`M ${apex} L ${foot}`} stroke="#9d174d" strokeWidth="2" strokeDasharray="5 3" />
        <path d={`M ${footX} ${footY - 10} h 10 v 10`} stroke="#9d174d" fill="none" />
        <text x={footX + 8} y="81" fontSize="13" fill="#9d174d">{heightKnown ? `${data.height} ${data.unit}` : 'h'}</text>
        {baseKnown ? <>
            <text x="146" y="191" fontSize="13">{data.width} {data.unit}</text>
            <text x={triangular ? 54 : 279} y="147" fontSize="13">{data.depth} {data.unit}</text>
        </> : <text x="164" y="192" fontSize="13">Base area B</text>}
    </svg>;
}

function Setup({data, story, inverse}: {data: PyramidVolumeProblem; story: boolean; inverse: boolean}) {
    const areaUnknown = inverse && data.inverseUnknown === 'base-area';
    const heightUnknown = inverse && data.inverseUnknown === 'height';
    const base = data.base === 'rectangle' ? 'rectangular base' : 'right-triangle base';
    const knownBase = data.base === 'rectangle'
        ? `a ${data.width} ${data.unit} by ${data.depth} ${data.unit} rectangular base`
        : `a right-triangle base with perpendicular edges ${data.width} ${data.unit} and ${data.depth} ${data.unit}`;
    if (story) {
        return <p>A fabricator is filling a pyramid-shaped mold with a {base}.
            {areaUnknown ? '' : ` The mold has ${knownBase}.`}
            {heightUnknown ? '' : ` Its perpendicular height is ${data.height} ${data.unit}.`}
            {inverse ? ` It holds exactly ${data.volume} ${data.unit}³ of material.` : ''}</p>;
    }
    return <>
        <PyramidDiagram data={data} baseKnown={!areaUnknown} heightKnown={!heightUnknown} />
        <p>The dashed segment is perpendicular to the base.
            {data.base === 'right-triangle' && !areaUnknown ? ' The two labeled base edges are perpendicular.' : ''}
            {inverse ? ` The volume is ${data.volume} ${data.unit}³.` : ''}</p>
    </>;
}

export function PyramidVolumeTask({data, answer, story = false, inverse = false}: Props) {
    const {base, baseArea, width, depth, height, volume, unit, inverseUnknown} = data;
    const areaUnknown = inverse && inverseUnknown === 'base-area';
    const unknown = !inverse ? 'volume' : areaUnknown ? 'base area' : 'perpendicular height';
    return <ExerciseCard title={`Find the pyramid’s ${unknown}`}>
        <Setup data={data} story={story} inverse={inverse} />
        <p>Find the {unknown}. Use V = Bh/3 and give the appropriate units.</p>
        {answer && <WorkedAnswer>
            {!areaUnknown && <p>The {base === 'rectangle' ? 'rectangular' : 'right-triangle'} base has area
                {' '}B = {width} · {depth}{base === 'right-triangle' ? '/2' : ''} = {baseArea} {unit}².</p>}
            {!inverse ? <p>Use the perpendicular height h = {height} {unit}.
                The volume is V = {baseArea} · {height}/3 = {volume} {unit}³.</p>
                : areaUnknown ? <p>Multiply V = Bh/3 by 3 and divide by h.
                    The base area is B = 3 · {volume}/{height} = {baseArea} {unit}².</p>
                    : <p>Multiply V = Bh/3 by 3 and divide by B.
                        The perpendicular height is h = 3 · {volume}/{baseArea} = {height} {unit}.</p>}
            {inverse && <p>Check that {baseArea} · {height}/3 gives the stated volume {volume} {unit}³.</p>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
