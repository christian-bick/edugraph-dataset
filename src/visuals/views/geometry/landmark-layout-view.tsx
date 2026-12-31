import type {ReactNode} from 'react';
import {compass, type GridPoint, type LandmarkId, landmarkIds, landmarkRouteCells, rotateGridPoint} from '../../../types/landmark-layout.ts';
import type {AbstractProblem, RenderPayload} from '../../../types/ml-engine.ts';
import {isDenseArray, isRecord} from '../../../types/problem-guards/values.ts';
import type {LandmarkLayoutProblem} from '../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';

const names = {gate: 'Gate', oak: 'Oak', pond: 'Pond', fountain: 'Fountain', garden: 'Garden', bench: 'Bench'} as const;
const arrows = {north: '↑', east: '→', south: '↓', west: '←'} as const;
const arrowDirections = {north: 'up', east: 'right', south: 'down', west: 'left'} as const;
const letters = ['A', 'B', 'C'] as const;
const isLandmark = (value: unknown): value is LandmarkId => landmarkIds.some(id => id === value);
const pointKey = (point: GridPoint): string => point.join(',');

function validLayout(data: LandmarkLayoutProblem): boolean {
    if (data.kind !== 'landmark-layout' || data.size !== 6 || !isRecord(data.landmarks)
        || !isRecord(data.comparison) || !isRecord(data.route)) return false;
    const points = landmarkIds.map(id => data.landmarks[id]);
    const isCell = (value: unknown): value is GridPoint => isDenseArray(value) && value.length === 2
        && value.every(index => typeof index === 'number' && Number.isInteger(index) && index >= 0 && index < data.size);
    if (!points.every(isCell) || new Set(points.map(pointKey)).size !== landmarkIds.length) return false;
    const {clockwiseQuarterTurns, references, candidates, target} = data.comparison;
    if (clockwiseQuarterTurns !== 1 && clockwiseQuarterTurns !== 3 || !isDenseArray(references) || references.length !== 2
        || !isDenseArray(candidates) || candidates.length !== 3 || ![...references, ...candidates].every(isLandmark)
        || new Set([...references, ...candidates]).size !== 5 || !candidates.includes(target)) return false;
    const {start, destination, facing, turn, firstDistance, secondDistance, visited} = data.route;
    if (!isLandmark(start) || !isLandmark(destination) || start === destination || !compass.includes(facing)
        || turn !== 'left' && turn !== 'right' || firstDistance !== 1 && firstDistance !== 2
        || secondDistance !== 1 && secondDistance !== 2 || !isDenseArray(visited) || !visited.every(isCell)) return false;
    const expected = landmarkRouteCells(data.landmarks[start], data.route).map(pointKey);
    return visited.length === expected.length && visited.every((point, index) => pointKey(point) === expected[index])
        && expected.at(-1) === pointKey(data.landmarks[destination]);
}

type MapMarker = {point: GridPoint; label: ReactNode; highlighted?: boolean; routeStep?: boolean};

function ParkMap({title, size, north, markers}: {title: string; size: number; north: keyof typeof arrows; markers: MapMarker[]}) {
    const byCell = new Map(markers.map(marker => [pointKey(marker.point), marker]));
    return (
        <section className="w-full max-w-[410px] rounded-lg border border-slate-200 bg-white p-3">
            <header className="mb-2 flex items-center justify-between gap-2 font-semibold">
                <h2>{title}</h2><span className="text-slate-600" aria-label={`North is ${arrowDirections[north]}`}>
                    {`North ${arrows[north]}`}
                </span>
            </header>
            <div className="grid overflow-hidden rounded border border-slate-300 bg-slate-300" style={{gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`}}>
                {Array.from({length: size * size}, (_, index) => {
                    const marker = byCell.get(pointKey([Math.floor(index / size), index % size]));
                    return <div key={index} data-marker={marker ? 'true' : undefined}
                        data-highlighted={marker?.highlighted ? 'true' : undefined} data-route-step={marker?.routeStep ? 'true' : undefined}
                        className={`flex h-12 items-center justify-center border border-slate-200 text-center text-xs font-semibold ${
                            marker?.highlighted ? 'bg-emerald-200 text-emerald-950' : marker?.routeStep ? 'bg-sky-100 text-sky-900'
                                : marker ? 'bg-sky-50 text-slate-900' : 'bg-stone-50'}`}>
                        {marker?.label ?? null}
                    </div>;
                })}
            </div>
        </section>
    );
}

function LocationExercise({data, completed}: {data: LandmarkLayoutProblem; completed: boolean}) {
    const {clockwiseQuarterTurns, references, candidates, target} = data.comparison;
    const targetLetter = letters[candidates.indexOf(target)];
    const mainMarkers = landmarkIds.map(id => ({point: data.landmarks[id], label: names[id], highlighted: completed && id === target}));
    const rotatedMarkers = [...references, ...candidates].map(id => ({
        point: rotateGridPoint(data.landmarks[id], data.size, clockwiseQuarterTurns),
        label: references.includes(id) ? names[id] : letters[candidates.indexOf(id)],
        highlighted: completed && id === target
    }));
    return <>
        <p className="text-lg font-semibold">{`Match the gate and oak on the two maps. Which letter marks the ${names[target].toLowerCase()} on the rotated map?`}</p>
        <div className="mt-3 flex flex-wrap gap-3">
            <ParkMap title="Park map" size={data.size} north="north" markers={mainMarkers} />
            <ParkMap title="Rotated map" size={data.size} north={compass[clockwiseQuarterTurns]} markers={rotatedMarkers} />
        </div>
        {completed && <p className="mt-3 rounded-lg bg-emerald-50 p-3" data-role="location-result">
            {`The north arrows show a quarter turn ${clockwiseQuarterTurns === 1 ? 'clockwise' : 'counterclockwise'}. The ${names[target].toLowerCase()} moves with the gate and oak to letter ${targetLetter}.`}
        </p>}
    </>;
}

function RouteExercise({data, completed}: {data: LandmarkLayoutProblem; completed: boolean}) {
    const {start, destination, facing, firstDistance, secondDistance, turn, visited} = data.route;
    const byPoint = new Map<string, MapMarker>(landmarkIds.map(id => [pointKey(data.landmarks[id]), {
        point: data.landmarks[id], label: id === start ? <span>{names[id]} {arrows[facing]}</span> : names[id],
        highlighted: completed && id === destination
    }]));
    if (completed) {
        for (const [index, point] of visited.slice(1, -1).entries()) {
            const key = pointKey(point);
            const existing = byPoint.get(key);
            byPoint.set(key, {point, label: existing?.label ?? index + 1, routeStep: true});
        }
    }
    const blockCount = (steps: number) => steps === 1 ? 'one block' : 'two blocks';
    return <>
        <p className="text-lg font-semibold">{`Start at the ${names[start].toLowerCase()} facing ${facing}. Which landmark do you reach?`}</p>
        <div className="mt-3 flex flex-wrap items-start gap-4">
            <ParkMap title="Park map" size={data.size} north="north" markers={[...byPoint.values()]} />
            <ol className="list-decimal space-y-2 pl-6 text-lg" data-role="route-instructions">
                <li>{`Go forward ${blockCount(firstDistance)}.`}</li><li>{`Turn ${turn}.`}</li><li>{`Go forward ${blockCount(secondDistance)}.`}</li>
            </ol>
        </div>
        {completed && <p className="mt-3 rounded-lg bg-emerald-50 p-3" data-role="route-result">
            {`Follow the shaded route from the ${names[start].toLowerCase()} to the ${names[destination].toLowerCase()}.`}
        </p>}
    </>;
}

export function LandmarkLayoutView({viewId, task, payload}: {
    viewId: string;
    task: 'location' | 'route';
    payload: RenderPayload<AbstractProblem<LandmarkLayoutProblem>>;
}) {
    const {problem: {data}, isSolutionView} = payload;
    validateProblemData(viewId, data, ['kind', 'size', 'landmarks', 'comparison', 'route']);
    if (!validLayout(data)) throw new ViewValidationError(viewId, 'Expected one consistent park map, rotated view and walking route.');
    return (
        <main className="w-[875px] max-w-full rounded-xl bg-white p-5 font-sans text-slate-900">
            {task === 'location' ? <LocationExercise data={data} completed={isSolutionView} /> : <RouteExercise data={data} completed={isSolutionView} />}
        </main>
    );
}
