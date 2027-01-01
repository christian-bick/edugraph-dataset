import {useState} from 'react';
import type {IntervalRateRule, PairedIntervalRatesProblem} from '../../../../types/paired-interval-rates.ts';
import {type ComparedRules, PairedRateDisplays, type RateContext} from './displays.tsx';

type RuleEntry = Readonly<{family: IntervalRateRule['family'] | ''; primary: string; intercept: string}>;
const blank: RuleEntry = {family: '', primary: '', intercept: ''};
const field = 'rounded border border-slate-300 bg-white px-2 py-1';
const integer = (value: string): number | null => /^-?\d{1,3}$/.test(value) && Math.abs(Number(value)) <= 300 ? Number(value) : null;

function readRule(entry: RuleEntry): IntervalRateRule | null {
    const primary = integer(entry.primary);
    if (!entry.family || primary === null) return null;
    if (entry.family === 'affine') {
        const intercept = integer(entry.intercept);
        return intercept === null ? null : {family: 'affine', slope: primary, intercept};
    }
    return primary === 0 ? null : {family: entry.family, factor: primary};
}

function RuleEditor({name, entry, edit}: {name: string; entry: RuleEntry; edit: (entry: RuleEntry) => void}) {
    const type = entry.family;
    return <fieldset className="min-w-0 space-y-2 rounded-md border border-slate-300 p-3">
        <legend className="px-1 text-sm font-semibold">Model {name}</legend>
        <label className="block text-sm">Rule
            <select aria-label={'Model ' + name + ' family'} className={'ml-2 ' + field} value={type} onChange={event => {
                edit({family: event.target.value as RuleEntry['family'], primary: '', intercept: ''});
            }}>
                <option value="">Choose a rule</option>
                <option value="affine">a·x + b</option>
                <option value="quadratic">a·x²</option>
                <option value="inverse">a/x</option>
            </select>
        </label>
        {type && <div className="flex flex-wrap gap-3 text-sm">
            <label>a <input aria-label={'Model ' + name + ' a'} className={'w-16 ' + field} inputMode="numeric" value={entry.primary}
                onChange={event => edit({...entry, primary: event.target.value})} /></label>
            {type === 'affine' && <label>b <input aria-label={'Model ' + name + ' b'} className={'w-16 ' + field} inputMode="numeric" value={entry.intercept}
                onChange={event => edit({...entry, intercept: event.target.value})} /></label>}
        </div>}
    </fieldset>;
}

export function IntervalRateWorkspace({data, context}: {data: PairedIntervalRatesProblem; context: RateContext}) {
    const [first, setFirst] = useState<RuleEntry>(blank);
    const [second, setSecond] = useState<RuleEntry>(blank);
    const [step, setStep] = useState('');
    const [result, setResult] = useState<{rules: ComparedRules; rows: number[]} | null>(null);
    const [status, setStatus] = useState('');
    const [start, , end] = data.inputs;
    return <section className="space-y-3 rounded-md border border-slate-300 bg-slate-50 p-3" data-role="comparison-workspace">
        <form className="space-y-2" onSubmit={event => {
            event.preventDefault();
            const a = readRule(first), b = readRule(second), tableStep = integer(step);
            if (!a || !b || tableStep === null || tableStep < 1 || tableStep > 4) {
                setResult(null);
                setStatus('Enter both rules and a whole-number table step from 1 to 4.');
                return;
            }
            const rows = Array.from({length: Math.floor((end - start) / tableStep) + 1}, (_, index) => start + index * tableStep);
            setResult({rules: [a, b], rows});
            setStatus(data.inputs.every(x => rows.includes(x)) ? 'The table displays all three comparison inputs.'
                : 'The table omits a comparison input. Try a different table step.');
        }}>
            <div className="grid gap-2 sm:grid-cols-2"><RuleEditor name="A" entry={first} edit={setFirst} />
                <RuleEditor name="B" entry={second} edit={setSecond} /></div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
                <label>Table step <input className={'w-16 ' + field} inputMode="numeric" value={step}
                    onChange={event => setStep(event.target.value)} /></label>
                <button className="rounded bg-slate-800 px-3 py-1.5 font-semibold text-white" type="submit">Plot and tabulate</button>
            </div>
        </form>
        {status && <p role="status" className="text-sm">{status}</p>}
        {result && <PairedRateDisplays rules={result.rules} data={data} context={context} rows={result.rows} />}
    </section>;
}
