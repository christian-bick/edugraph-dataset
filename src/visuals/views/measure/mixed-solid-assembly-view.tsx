import type {AbstractProblem, RenderPayload} from '../../../types/ml-engine.ts';
import {measureSolidAssembly, type MixedSolidAssemblyProblem, type SolidAssemblyGeometry, type SolidMeasure} from '../../../types/mixed-solid-assembly.ts';
import {isRecord} from '../../../types/problem-guards/values.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {MixedSolidAssemblyFigure} from './mixed-solid-assembly-figure.tsx';

const text = ({constant, pi}: SolidMeasure): string => [constant || null, pi ? `${pi}π` : null].filter(Boolean).join(' + ');

const positiveMeasure = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value) && value > 0;

function isAssemblyGeometry(geometry: unknown): geometry is SolidAssemblyGeometry {
    if (!isRecord(geometry) || !positiveMeasure(geometry.baseHeight)) return false;
    switch (geometry.shape) {
        case 'prism-pyramid':
            return positiveMeasure(geometry.side) && positiveMeasure(geometry.topHeight)
                && geometry.slant === Math.hypot(geometry.side / 2, geometry.topHeight);
        case 'prism-cylinder':
            return positiveMeasure(geometry.side) && positiveMeasure(geometry.radius) && positiveMeasure(geometry.topHeight)
                && geometry.side >= 2 * geometry.radius;
        case 'cylinder-cone':
            return positiveMeasure(geometry.radius) && positiveMeasure(geometry.topHeight)
                && geometry.slant === Math.hypot(geometry.radius, geometry.topHeight);
        case 'cylinder-caps':
            return positiveMeasure(geometry.radius);
        default:
            return false;
    }
}

function measuresAgree(actual: unknown, expected: Record<string, SolidMeasure>): boolean {
    return isRecord(actual) && Object.entries(expected).every(([key, {constant, pi}]) => {
        const measure = actual[key];
        return isRecord(measure) && Number.isFinite(constant) && Number.isFinite(pi) && measure.constant === constant && measure.pi === pi;
    });
}

function describe(geometry: SolidAssemblyGeometry) {
    const b = geometry.baseHeight;
    switch (geometry.shape) {
        case 'prism-pyramid': {
            const {side: s, topHeight: h, slant: l} = geometry;
            return {base: 'Rectangular prism', attached: 'Square pyramid', baseSize: `Square side ${s} cm and height ${b} cm`,
                attachedSize: `Square side ${s} cm`, height: h, slant: l,
                baseVolume: `${s}² × ${b}`, attachedVolume: `${s}² × ${h} ÷ 3`,
                baseSurface: `2 × ${s}² + 4 × ${s} × ${b}`, attachedSurface: `${s}² + 2 × ${s} × ${l}`,
                contacts: 'One square face from each solid is inside the join.'};
        }
        case 'prism-cylinder': {
            const {side: s, radius: r, topHeight: h} = geometry;
            return {base: 'Rectangular prism', attached: 'Cylinder', baseSize: `Square side ${s} cm and height ${b} cm`,
                attachedSize: `Radius ${r} cm`, height: h,
                baseVolume: `${s}² × ${b}`, attachedVolume: `π × ${r}² × ${h}`,
                baseSurface: `2 × ${s}² + 4 × ${s} × ${b}`, attachedSurface: `2π × ${r}² + 2π × ${r} × ${h}`,
                contacts: 'The cylinder base and its matching disk on the prism are inside the join. The rest of the square top stays exposed.'};
        }
        case 'cylinder-cone': {
            const {radius: r, topHeight: h, slant: l} = geometry;
            return {base: 'Cylinder', attached: 'Cone', baseSize: `Radius ${r} cm and height ${b} cm`,
                attachedSize: `Radius ${r} cm`, height: h, slant: l,
                baseVolume: `π × ${r}² × ${b}`, attachedVolume: `π × ${r}² × ${h} ÷ 3`,
                baseSurface: `2π × ${r}² + 2π × ${r} × ${b}`, attachedSurface: `π × ${r}² + π × ${r} × ${l}`,
                contacts: 'The cylinder top disk and the cone base disk are inside the join.'};
        }
        case 'cylinder-caps': {
            const {radius: r} = geometry;
            return {base: 'Cylinder', attached: 'Two hemispheres', baseSize: `Radius ${r} cm and height ${b} cm`,
                attachedSize: `Radius ${r} cm each`,
                baseVolume: `π × ${r}² × ${b}`, attachedVolume: `4π × ${r}³ ÷ 3`,
                baseSurface: `2π × ${r}² + 2π × ${r} × ${b}`, attachedSurface: `4π × ${r}² + 2π × ${r}²`,
                contacts: 'The two rounded surfaces together make a sphere’s surface. Each end join hides two disks, so four disks are removed.'};
        }
    }
}

export function MixedSolidAssemblyView({payload, surface}: {
    payload: RenderPayload<AbstractProblem<MixedSolidAssemblyProblem>>;
    surface: boolean;
}) {
    const {viewId, problem: {data}, isSolutionView} = payload;
    validateProblemData(viewId, data, ['kind', 'geometry', 'volume', 'surface']);
    if (data.kind !== 'mixed-solid-assembly' || !isAssemblyGeometry(data.geometry)) {
        throw new ViewValidationError(viewId, 'Expected valid dimensions for one joined solid.');
    }
    const {geometry, volume, surface: boundaries} = data;
    const expected = measureSolidAssembly(geometry);
    if (!measuresAgree(volume, expected.volume) || !measuresAgree(boundaries, expected.surface)) {
        throw new ViewValidationError(viewId, 'Expected exact volume and surface measures for the joined solid.');
    }
    const steps = describe(geometry);
    const dimension = surface && steps.slant ? `Slant height ${steps.slant} cm` : steps.height ? `Height ${steps.height} cm` : undefined;
    const unit = surface ? 'cm²' : 'cm³';
    return (
        <main className="w-[750px] max-w-full rounded-xl bg-white p-6 font-sans text-slate-900">
            <p className="text-xl font-semibold">{surface
                ? 'Find the exposed surface area. Identify the surfaces hidden where the parts join.'
                : 'Find the volume of the joined solid. Show the volume of each part before you add.'}</p>
            <div className="mt-3 grid grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] items-center gap-4">
                <MixedSolidAssemblyFigure geometry={geometry} markContacts={surface && isSolutionView} />
                <div className="space-y-3">
                    <div className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-2"><p className="font-bold">{steps.base}</p><p>{steps.baseSize}</p></div>
                    <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2">
                        <p className="font-bold">{steps.attached}</p><p>{steps.attachedSize}{dimension && ` · ${dimension}`}</p>
                    </div>
                </div>
            </div>
            {isSolutionView && <section className="space-y-2 rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-lg text-emerald-950" aria-label="Completed solid measurement">
                {surface ? <>
                    <p>{steps.base}: {steps.baseSurface} = {text(boundaries.base)} {unit}.</p>
                    <p>{steps.attached}: {steps.attachedSurface} = {text(boundaries.attached)} {unit} before joining.</p>
                    <p>{steps.contacts} Subtract {text(boundaries.hidden)} {unit} of hidden surface.</p>
                    <p className="text-xl font-bold" data-role="solid-surface-result">Exposed surface area = {text(boundaries.exposed)} {unit}.</p>
                </> : <>
                    <p>{steps.base}: {steps.baseVolume} = {text(volume.base)} {unit}.</p>
                    <p>{steps.attached}: {steps.attachedVolume} = {text(volume.attached)} {unit}.</p>
                    {geometry.shape === 'cylinder-caps' && <p>The two hemispheres have the same total volume as a sphere of the same radius.</p>}
                    <p className="text-xl font-bold" data-role="solid-volume-result">Total volume = {text(volume.total)} {unit}.</p>
                </>}
            </section>}
        </main>
    );
}
