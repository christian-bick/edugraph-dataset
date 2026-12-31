import type {MeasurementSetupProblem} from '../../../types/problems.ts';
import {getRulerTicks, type Tick} from '../measure/ruler-scale.ts';
import {formatDigitalTime} from '../time/digital-time.ts';

const percentage = (value: number, total: number) => `${100 * (value / total)}%`;

function lengthTicks(maximum: number): Tick[] {
    if (maximum <= 100) {
        return getRulerTicks(maximum, 0, 1).map(tick => tick.x === maximum ? {...tick, value: maximum, y2: 20} : tick);
    }
    const step = Math.ceil(maximum / 10);
    return [...Array.from({length: 10}, (_, index) => index * step).filter(value => value < maximum), maximum]
        .map(value => ({x: value, y2: 20, strokeWidth: 1, value}));
}

function LengthSetup({length, maximum, offset, tape}: {length: number; maximum: number; offset: number; tape: boolean}) {
    const left = percentage(offset, maximum);
    const edge = percentage(offset + length, maximum);
    const curved = tape && offset > 0;
    return (
        <figure className="space-y-2" aria-label={tape ? 'Board beside a measuring tape' : 'Strip beside a ruler'} data-setup={tape ? 'tape' : 'ruler'}>
            <figcaption className="text-center text-sm font-semibold">{tape ? 'Board and measuring tape' : 'Strip and ruler'}</figcaption>
            <div className="relative mx-4 h-28 text-slate-800">
                <span className="absolute top-2 h-6 rounded-sm border border-sky-800 bg-sky-200"
                    style={{left, width: percentage(length, maximum)}} data-role="measured-object" />
                {[left, edge].map(point => (
                    <span key={point} className="absolute top-8 h-6 border-l border-dashed border-sky-700" style={{left: point}} />
                ))}
                <div className="absolute right-0 top-14 h-8 border border-amber-700 bg-amber-100"
                    style={{left: curved ? left : 0}} />
                {curved && (
                    <div className="absolute left-0 top-14 h-5 -translate-y-1/2 rounded-t-full border-x-2 border-t-4 border-amber-700 bg-amber-100"
                        style={{width: left}} data-role="curved-tape" />
                )}
                {lengthTicks(maximum).map(({x, y2, strokeWidth, value}) => (
                    <span key={x} className="absolute top-14" style={{left: percentage(x, maximum)}}>
                        <span className="block border-l border-amber-950" style={{height: y2 - 4, borderLeftWidth: strokeWidth}} />
                        {value !== undefined && (
                            <span className="absolute left-0 top-4 -translate-x-1/2 font-mono text-xs font-bold">{value}</span>
                        )}
                    </span>
                ))}
                <span className="absolute right-0 top-24 text-xs font-bold">cm</span>
            </div>
        </figure>
    );
}

export function setupTime(totalMinutes: number): string {
    return formatDigitalTime({hour: Math.floor(totalMinutes / 60), minute: totalMinutes % 60});
}

export function ClockReadings({readings: [start, finish]}: {readings: readonly [number, number]}) {
    return (
        <dl className="grid grid-cols-2 gap-3 text-center" data-role="clock-readings">
            {([['Start', start], ['Finish', finish]] as const).map(([label, minute]) => (
                <div key={label} className="space-y-1">
                    <dt className="text-sm font-semibold">{label}</dt>
                    <dd className="rounded-lg bg-slate-800 px-3 py-2 font-mono text-2xl font-bold text-white">{setupTime(minute)}</dd>
                </div>
            ))}
        </dl>
    );
}

function MassSetup({emptyGrams, loadedGrams}: {emptyGrams: number; loadedGrams: number}) {
    return (
        <div className="grid grid-cols-2 gap-3" data-setup="digital-scale">
            {([
                {label: 'Empty container', grams: emptyGrams, filled: false},
                {label: 'Container with items', grams: loadedGrams, filled: true}
            ] as const).map(({label, grams, filled}) => (
                <figure key={label} className="space-y-2 text-center">
                    <figcaption className="text-sm font-semibold">{label}</figcaption>
                    <div className="mx-auto flex h-10 w-16 items-end justify-center gap-1 rounded-b-2xl border-x-2 border-b-2 border-slate-600 bg-slate-50 p-1" aria-hidden="true">
                        {filled && <span className="block h-4 w-10 rounded-t-xl bg-sky-300" />}
                    </div>
                    <div className="rounded-lg border border-slate-500 bg-slate-200 px-2 py-2">
                        <span className="block rounded bg-slate-800 px-2 py-1 font-mono text-xl font-bold text-white">{`${grams} g`}</span>
                    </div>
                </figure>
            ))}
        </div>
    );
}

function JugSetup({capacity, fill, eyeLevel}: {capacity: number; fill: number; eyeLevel: number}) {
    const marks = capacity <= 10
        ? Array.from({length: capacity + 1}, (_, index) => index)
        : [...Array.from({length: 10}, (_, index) => Math.floor(index * (capacity / 10))), capacity];
    return (
        <figure className="flex items-center justify-center py-4" aria-label="Jug with a liquid level and an eye sight line" data-setup="measuring-jug">
            <div className="relative h-40 w-64">
                <div className="absolute bottom-0 right-5 h-full w-28 rounded-b-2xl border-x-2 border-b-2 border-slate-600 bg-white">
                    <span className="absolute -right-7 top-6 h-16 w-7 rounded-r-xl border-y-2 border-r-2 border-slate-600" />
                    <span className="absolute inset-x-0 bottom-0 rounded-b-xl border-t-2 border-sky-700 bg-sky-200"
                        style={{height: percentage(fill, capacity)}} data-role="liquid-surface" />
                    {marks.map(mark => (
                        <span key={mark} className="absolute left-1 flex -translate-y-1/2 items-center gap-1 font-mono text-xs font-bold"
                            style={{top: percentage(capacity - mark, capacity)}}>
                            <span className="w-4 border-t border-slate-700" />
                            <span>{mark}</span>
                        </span>
                    ))}
                    <span className="absolute right-1 top-1 text-xs font-bold">L</span>
                </div>
                <div className="absolute left-2 right-[72px] flex -translate-y-1/2 items-center gap-2"
                    style={{top: percentage(capacity - eyeLevel, capacity)}} data-role="sightline">
                    <span className="flex h-5 w-7 shrink-0 items-center justify-center rounded-full border border-slate-700 bg-white" role="img" aria-label="Eye">
                        <span className="h-2 w-2 rounded-full bg-slate-800" />
                    </span>
                    <span className="flex-1 border-t-2 border-dashed border-slate-600" />
                </div>
            </div>
        </figure>
    );
}

export function MeasurementSetupDiagram({data, choice}: {data: MeasurementSetupProblem; choice: 'valid' | 'alternate'}) {
    switch (data.instrument) {
        case 'ruler':
            return <LengthSetup length={data.lengthCentimetres} maximum={data.scaleLengthCentimetres} offset={data[choice].startCentimetres} tape={false} />;
        case 'tape':
            return <LengthSetup length={data.lengthCentimetres} maximum={data.scaleLengthCentimetres} offset={data[choice].slackCentimetres} tape />;
        case 'digital-clock':
            return <ClockReadings readings={data[choice]} />;
        case 'digital-scale':
            return <MassSetup {...data[choice]} />;
        case 'measuring-jug':
            return <JugSetup capacity={data.capacityLitres} fill={data.fillLitres} eyeLevel={data[choice].sightlineMarkLitres} />;
    }
}
