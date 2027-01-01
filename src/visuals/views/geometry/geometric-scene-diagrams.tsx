import type {ReactNode} from 'react';
import type {GeometricSceneFeaturesProblem, GeometricScenePoint, GeometricSceneSite} from '../../../types/geometric-scene-features.ts';

export const siteNames: Record<GeometricSceneSite, string> = {school: 'School', station: 'Station', library: 'Library'};
const siteColors: Record<GeometricSceneSite, string> = {school: '#e8b99a', station: '#b7cbdc', library: '#d8c6b7'};
const focus = '#a13a08';
const pathA = '#125981';
const pathB = '#992b60';

function Scene({label, children}: {label: string; children: ReactNode}) {
    return <svg viewBox="0 0 540 283" className="block h-auto w-full rounded-md" role="img" aria-label={label}>{children}</svg>;
}

function StreetBackdrop({site}: {site: GeometricSceneSite}) {
    return <>
        <rect width="540" height="283" fill="#e1eff5" />
        <path d="M0 181H540V247H0z" fill="#eee7d8" />
        <path d="M0 247H540V283H0z" fill="#536575" />
        <path d="M10 267H530" stroke="#f8f6df" strokeWidth="2" strokeDasharray="24 15" />
        <path d="M0 245H540M18 219H521M86 218v27M161 218v27M301 218v27M405 218v27" stroke="#c3b9a7" />
        <path d="M80 166V222M461 170V225" stroke="#7d7361" strokeWidth="7" />
        <circle cx="80" cy="155" r="30" fill="#709083" />
        <circle cx="462" cy="158" r="31" fill="#709083" />
        <circle cx="67" cy="149" r="17" fill="#82a194" />
        <circle cx="473" cy="149" r="19" fill="#82a194" />
        <text x="20" y="29" fill="#274254" fontSize="16" fontWeight="600">{siteNames[site]}</text>
    </>;
}

type Facade = Extract<GeometricSceneFeaturesProblem, {scene: 'facade'}>;
export function SceneFacade({data}: {data: Facade}) {
    const {site, feature, width, height, roofRise, railLength} = data;
    const floor = 221;
    const left = 270 - 11 * width;
    const right = 270 + 11 * width;
    const eave = floor - 17 * height;
    const apex = eave - 12 * roofRise;
    const railY = 201, railLeft = left + 14, railRight = railLeft + railLength * 13;
    const facade = `M${left} ${eave}H${right}V${floor}H${left}z`;
    const roof = `M${left - 8} ${eave}L270 ${apex} ${right + 8} ${eave}z`;
    return <Scene label={siteNames[site] + ' building with one feature highlighted in orange'}>
        <StreetBackdrop site={site} />
        <path d={facade} fill={siteColors[site]} stroke="#5d4c44" strokeWidth="2" />
        <path d={roof} fill="#6a4750" stroke="#503c42" strokeWidth="2" />
        <path d={`M${left} ${floor - 12}H${right}`} stroke="#5d4c44" strokeWidth="2" />
        <path d={`M246 ${floor}v-50h48v50`} fill="#3c5664" stroke="#273d47" strokeWidth="2" />
        <path d={`M${left + 20} ${floor - 62}h39v24h-39zM${right - 59} ${floor - 62}h39v24h-39z`}
            fill="#f3f5ef" stroke="#596c6d" strokeWidth="2" />
        <path d={`M${railLeft} 219V${railY}H${railRight}V219`} fill="none" stroke="#55717c" strokeWidth="4" />
        {feature === 'point' && <circle data-mark="focus" cx={railLeft} cy={railY} r="5" fill={focus} stroke="white" strokeWidth="1.5" />}
        {feature === 'line' && <path data-mark="focus"
            d={`M${left - 27} ${eave}H${right + 27}m-9 -6 9 6-9 6M${left - 18} ${eave - 6}l-9 6 9 6`}
            stroke={focus} strokeWidth="3.5" fill="none" />}
        {feature === 'line-segment' && <g data-mark="focus" stroke={focus} fill={focus}>
            <path d={`M${railLeft} ${railY}H${railRight}`} strokeWidth="4" />
            <circle cx={railLeft} cy={railY} r="4" /><circle cx={railRight} cy={railY} r="4" />
        </g>}
        {feature === 'angle' && <g data-mark="focus" stroke="#fbe797" fill="none">
            <path d={roof} strokeWidth="3" strokeDasharray={`${2 * Math.hypot(right + 8 - 270, apex - eave)} 1000`} />
            <path d={`M245 ${apex + (eave - apex) * 25 / (right + 8 - 270)}Q270 ${apex + 28} 295 ${apex + (eave - apex) * 25 / (right + 8 - 270)}`}
                strokeWidth="3" />
        </g>}
        {feature === 'plane' && <path data-mark="focus" d={facade} fill="#ffe5ab" fillOpacity=".42" stroke={focus} strokeWidth="3.5" />}
    </Scene>;
}

type Objects = Extract<GeometricSceneFeaturesProblem, {scene: 'objects'}>;
export function SceneObjects({data}: {data: Objects}) {
    const [width, depth, height] = data.locker;
    const [radius, bollardHeight] = data.bollard;
    const boxX = 124, boxWidth = width * 19, boxDepth = depth * 12, boxTop = 216 - height * 15;
    const postX = 359, postWidth = 12 * radius, postTop = 217 - bollardHeight * 14;
    const boxMark = data.feature === 'prism';
    const boxFaces = [
        `M${boxX} ${boxTop}h${boxWidth}v${216 - boxTop}H${boxX}z`,
        `M${boxX} ${boxTop}l${boxDepth} -17h${boxWidth}l${-boxDepth} 17z`,
        `M${boxX + boxWidth} ${boxTop}l${boxDepth} -17v${216 - boxTop}l${-boxDepth} 17z`
    ];
    return <Scene label={siteNames[data.site] + ' entrance with one object highlighted in orange'}>
        <StreetBackdrop site={data.site} />
        <path d="M48 51H493V174H48z" fill={siteColors[data.site]} stroke="#7d7a71" strokeWidth="2" />
        <path d="M50 104h443M50 151h443" stroke="#aaa08d" />
        <path d="M261 64h57v110h-57z" fill="#47616e" stroke="#344851" strokeWidth="2" />
        <path d="M288 65v109M265 119h49" stroke="#78909a" />
        <path d="M74 66h55v25H74zM376 66h84v25h-84z" fill="#e4eef0" stroke="#80969a" strokeWidth="2" />
        <ellipse cx="198" cy="223" rx="86" ry="12" fill="#443f36" opacity=".16" />
        <ellipse cx={postX + 8} cy="223" rx={postWidth + 9} ry="8" fill="#443f36" opacity=".16" />
        <g data-mark={boxMark ? 'focus' : undefined} stroke={boxMark ? focus : '#3a515c'} strokeWidth={boxMark ? 3.5 : 2}>
            {boxFaces.map((face, index) => <path key={face} d={face}
                fill={(boxMark ? ['#efaf68', '#ffdda3', '#cc874b'] : ['#7d9da9', '#acc6cd', '#577983'])[index]} />)}
            <path d={`M${boxX + 8} ${boxTop + 29}h${boxWidth - 16}m${-boxWidth + 16} 27h${boxWidth - 16}`} fill="none" strokeWidth="1.6" />
        </g>
        <g data-mark={boxMark ? undefined : 'focus'} stroke={boxMark ? '#3a515c' : focus} strokeWidth={boxMark ? 2 : 3.5}>
            <path d={`M${postX - postWidth} ${postTop}v${217 - postTop}a${postWidth} 8 0 0 0 ${2 * postWidth} 0v${postTop - 217}z`}
                fill={boxMark ? '#8ba5ae' : '#efaf68'} />
            <ellipse cx={postX} cy={postTop} rx={postWidth} ry="8" fill={boxMark ? '#c1d2d7' : '#ffdda3'} />
        </g>
    </Scene>;
}

type Street = Extract<GeometricSceneFeaturesProblem, {scene: 'street'}>;
function map([x, y]: GeometricScenePoint): GeometricScenePoint {
    return [270 + 14 * x, 143 - 14 * y];
}

function path([x, y]: GeometricScenePoint, [u, v]: GeometricScenePoint): string {
    return `M${x} ${y}L${u} ${v}`;
}

function toward([x, y]: GeometricScenePoint, [u, v]: GeometricScenePoint, length: number): GeometricScenePoint {
    const scale = length / Math.hypot(u - x, v - y);
    return [(u - x) * scale, (v - y) * scale];
}

function parallelTick(a: GeometricScenePoint, b: GeometricScenePoint): string {
    const [x, y] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const end = a[0] > b[0] || (a[0] === b[0] && a[1] > b[1]) ? a : b;
    const [dx, dy] = toward([x, y], end, 6);
    return path([x - dx - dy, y - dy + dx], [x, y]) + path([x, y], [x - dx + dy, y - dy - dx]);
}

function rightAngle(crossing: GeometricScenePoint, a: GeometricScenePoint, b: GeometricScenePoint): string {
    const [x, y] = crossing;
    const [dx, dy] = toward(crossing, a, 13);
    const [du, dv] = toward(crossing, b, 13);
    const point: GeometricScenePoint = [x + dx + du, y + dy + dv];
    return path([x + dx, y + dy], point) + path(point, [x + du, y + dv]);
}

export function ScenePaths({data, answer}: {data: Street; answer: boolean}) {
    const [a0, a1] = data.first.map(map) as [GeometricScenePoint, GeometricScenePoint];
    const [b0, b1] = data.second.map(map) as [GeometricScenePoint, GeometricScenePoint];
    const crossing = data.crossing && map(data.crossing);
    return <Scene label={siteNames[data.site] + ' viewed from above, with paths A and B highlighted'}>
        <rect width="540" height="283" fill="#e1ece0" />
        <path d="M23 25H171V101H35V77H23z" fill={siteColors[data.site]} stroke="#6b746c" strokeWidth="2" />
        <path d="M25 25H172v12H25z" fill="#685a55" />
        <text x="42" y="62" fill="#274254" fontSize="15" fontWeight="600">{siteNames[data.site]}</text>
        <path d="M30 228H514V272H30z" fill="#617082" />
        <path d="M42 250H503" stroke="white" strokeWidth="1.7" strokeDasharray="21 14" />
        <path d="M439 27H516V80H439z" fill="#c6cfd1" stroke="#8e9ba2" strokeWidth="2" />
        <path d="M446 37h60M446 52h60M446 67h60" stroke="#f5f8f9" strokeWidth="2" />
        <circle cx="398" cy="70" r="19" fill="#7fa593" /><circle cx="112" cy="184" r="17" fill="#7fa593" />
        <circle cx="481" cy="181" r="21" fill="#7fa593" />
        <g fill="none" strokeLinecap="round">
            <path d={path(a0, a1)} stroke="#f4e5cf" strokeWidth="21" />
            <path d={path(b0, b1)} stroke="#f4e5cf" strokeWidth="21" />
            <path d={path(a0, a1)} stroke={pathA} strokeWidth="4" />
            <path d={path(b0, b1)} stroke={pathB} strokeWidth="4" />
        </g>
        <text x={a1[0] + 8} y={a1[1] - 8} fill={pathA} fontSize="17" fontWeight="bold">A</text>
        <text x={b1[0] + 10} y={b1[1] + (crossing ? -5 : 23)} fill={pathB} fontSize="17" fontWeight="bold">B</text>
        {answer && crossing && (data.relation === 'perpendicular'
            ? <path data-mark="relation-evidence" d={rightAngle(crossing, a1, b1)} fill="none" stroke="#273441" strokeWidth="2" />
            : <circle data-mark="relation-evidence" cx={crossing[0]} cy={crossing[1]} r="5" fill="#273441" stroke="white" strokeWidth="1.4" />)}
        {answer && !crossing && <path data-mark="relation-evidence"
            d={parallelTick(a0, a1) + parallelTick(b0, b1)}
            fill="none" stroke="#273441" strokeWidth="2" />}
    </Scene>;
}
