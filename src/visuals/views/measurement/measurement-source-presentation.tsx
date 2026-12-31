import type {ReactNode} from 'react';
import {decimalNumeral} from '../../../types/problem-guards/coordinate.ts';
import type {ContextualMeasurementSourceProblem} from '../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';
import {isContextualMeasurementSourceProblem} from '../../../types/problem-guards/contextual-measurement-source.ts';

export function validateMeasurementSource(viewId: string, value: ContextualMeasurementSourceProblem) {
    validateProblemData(viewId, value, ['kind', 'measure', 'unit', 'objects', 'method', 'outcome']);
    if (!isContextualMeasurementSourceProblem(value)) {
        throw new ViewValidationError(viewId, 'Expected consistent recorded measurements, method requirements and a comparison limit.');
    }
}

export const sourceValue = (hundredths: number, unit: ContextualMeasurementSourceProblem['unit']): string =>
    `${decimalNumeral(hundredths, 2)} ${unit}`;

const lengthWords = {
    items: ['Panel A', 'Panel B'],
    source: 'Panel specification',
    primaryLabel: 'Length',
    otherLabel: 'Width',
    purpose: 'The two panels will be placed end to end.',
    relevance: 'The two lengths run in the direction in which the panels are joined. The widths measure across the panels.',
    methodPurpose: 'Measure the full length of each panel with the proposed tape method.',
    longest: 'longest panel',
    resolution: 'largest acceptable spacing',
    positiveClaim: 'The panels fit end to end within the available length.',
    negativeClaim: 'The panels are too long to fit end to end.',
    claimLabel: 'Combined length',
    limitLabel: 'Available length'
} as const;

const massWords = {
    items: ['Case A', 'Case B'],
    source: 'Equipment case specification',
    primaryLabel: 'Loaded mass',
    otherLabel: 'Empty case mass',
    purpose: 'Both loaded equipment cases will be placed on the same platform.',
    relevance: 'The loaded masses include the equipment that will be on the platform. Empty masses describe the cases alone.',
    methodPurpose: 'Weigh each loaded case separately using the proposed scale method.',
    longest: 'heaviest loaded case',
    resolution: 'largest acceptable increment',
    positiveClaim: 'The platform can carry both loaded cases.',
    negativeClaim: 'Both loaded cases together exceed the platform capacity.',
    claimLabel: 'Combined loaded mass',
    limitLabel: 'Platform capacity'
} as const;

export function measurementSourcePresentation(data: ContextualMeasurementSourceProblem) {
    if (data.measure === 'length') {
        return {...lengthWords, objects: data.objects.map(({lengthHundredths, widthHundredths}) => ({
            primary: lengthHundredths, other: widthHundredths
        }))};
    }
    return {...massWords, objects: data.objects.map(({loadedHundredths, emptyHundredths}) => ({
        primary: loadedHundredths, other: emptyHundredths
    }))};
}

export function MeasurementDecisionCard({title, children}: {title: string; children: ReactNode}) {
    return <main className="mx-auto w-[700px] max-w-[96vw] space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-5 text-lg text-slate-900">
        <h1 className="text-xl font-semibold">{title}</h1>
        {children}
    </main>;
}

export function RecordedMeasurements({data, highlight = false}: {data: ContextualMeasurementSourceProblem; highlight?: boolean}) {
    const {items, source, primaryLabel, otherLabel, objects} = measurementSourcePresentation(data);
    const rows = objects.flatMap(({primary, other}, index) => {
        const entries = [{label: primaryLabel, value: primary, primary: true}, {label: otherLabel, value: other, primary: false}];
        return (index === 0 ? entries : entries.reverse()).map(entry => ({...entry, item: items[index]!}));
    });
    return <table aria-label={source} className="w-full border-collapse overflow-hidden rounded-lg border border-slate-300 text-left text-base">
        <caption className="mb-1 text-left text-sm font-semibold text-slate-700">{source}</caption>
        <thead className="bg-indigo-100">
            <tr><th scope="col" className="px-3 py-1.5">Item</th>
                <th scope="col" className="px-3 py-1.5">Measurement</th>
                <th scope="col" className="px-3 py-1.5">Recorded value</th></tr>
        </thead>
        <tbody>
            {rows.map(({item, label, value, primary}) => <tr key={`${item} ${label}`}
                data-relevant={highlight && primary ? 'true' : undefined}
                className={highlight && primary ? 'border-t border-slate-200 bg-emerald-100 font-semibold' : 'border-t border-slate-200 bg-white'}>
                <td className="px-3 py-1.5">{item}</td>
                <td className="px-3 py-1.5">{label}</td>
                <td className="px-3 py-1.5 tabular-nums">{sourceValue(value, data.unit)}</td>
            </tr>)}
        </tbody>
    </table>;
}
