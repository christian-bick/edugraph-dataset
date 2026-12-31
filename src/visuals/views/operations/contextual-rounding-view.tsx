import type {ReactNode} from 'react';

export function fixedPointText(value: number, unitsPerWhole: number): string {
    const decimalPlaces = String(unitsPerWhole).length - 1;
    if (decimalPlaces === 0) return String(value);
    const digits = String(value).padStart(decimalPlaces + 1, '0');
    return `${digits.slice(0, -decimalPlaces)}.${digits.slice(-decimalPlaces)}`;
}

export function roundingPlaceText(place: number, unitsPerWhole: number): string {
    const quantum = fixedPointText(place, unitsPerWhole).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
    return `Nearest ${quantum}`;
}

export function ContextualRoundingExercise({children}: {children: ReactNode}) {
    return <main className="w-[720px] max-w-full space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-900">{children}</main>;
}

export function RoundingPlaceChoices({choices}: {choices: readonly string[]}) {
    return (
        <ul className="flex flex-wrap gap-3" aria-label="Rounding places">
            {choices.map(place => <li key={place} className="rounded-lg border border-slate-300 px-4 py-2">{place}</li>)}
        </ul>
    );
}

type RoundingOptionRow = {
    place: string;
    readings: readonly string[];
    adequate: boolean;
    chosen: boolean;
};

export function RoundingOptionTable({headings, rows}: {headings: readonly string[]; rows: readonly RoundingOptionRow[]}) {
    return (
        <div className="overflow-x-auto rounded-lg border border-slate-300">
            <table className="w-full border-collapse text-left text-sm" aria-label="Rounding options" data-role="rounding-options">
                <thead className="bg-slate-100">
                    <tr>
                        <th className="px-3 py-2" scope="col">Place</th>
                        {headings.map(heading => <th key={heading} className="px-3 py-2" scope="col">{heading}</th>)}
                        <th className="px-3 py-2" scope="col">Within limit?</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(({place, readings, adequate, chosen}) => (
                        <tr key={place} className={chosen ? 'border-t border-emerald-300 bg-emerald-50' : 'border-t border-slate-300'}
                            data-role={chosen ? 'chosen-place' : 'other-place'}>
                            <th className="px-3 py-2 font-semibold" scope="row">{place}</th>
                            {readings.map((reading, index) => <td key={headings[index]} className="px-3 py-2 font-mono">{reading}</td>)}
                            <td className="px-3 py-2">{adequate ? 'Yes' : 'No'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
