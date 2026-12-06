import type {AffineRule, PairedFunctionRelationsProblem} from '../../../types/grade-08-functions-statistics.ts';
import {CoordinatePlot, equationText, ExerciseCard, NumberPairsTable, WorkedAnswer} from '../grade-08-quantitative-display.tsx';
import type {FormPair, Representation} from './grade-08-paired-representations.ts';

const quantityLabels = {
    general: {xLabel: 'Input x', yLabel: 'Output y'},
    proportional: {xLabel: 'Time x (h)', yLabel: 'Distance y (km)'}
};

function RepresentationCard({rule, form, proportional}: {rule: AffineRule; form: Representation; proportional: boolean}) {
    const labels = proportional ? quantityLabels.proportional : quantityLabels.general;
    switch (form) {
        case 'graph': {
            const first = rule.points[0]!, last = rule.points.at(-1)!;
            return <div>
                <CoordinatePlot scalePoints={rule.points} points={rule.points} line={rule.points}
                    markedEndpoints={[first, last]} {...labels} />
                <p className="mt-1 text-sm text-slate-700">Square markers at ({first.x}, {first.y}) and ({last.x}, {last.y}).</p>
            </div>;
        }
        case 'table': return <NumberPairsTable points={rule.points} {...labels} />;
        case 'equation': return <p className="text-xl">{equationText(rule.slope, rule.intercept)}</p>;
        case 'description': return <p>At x = 0, the {proportional ? 'distance' : 'output'} is {rule.intercept}.
            {rule.slope === 0 ? ' It stays constant as the input increases.'
                : ` For every increase of 1 in ${proportional ? 'time in hours' : 'the input'}, it ${rule.slope > 0 ? 'increases' : 'decreases'} by ${Math.abs(rule.slope)}${proportional ? ' km' : ''}.`}
        </p>;
    }
}

function assignForms(forms: FormPair, seed: number): FormPair {
    return (seed & 1) === 0 ? forms : [forms[1], forms[0]];
}

function Cards({data, forms, proportional}: {data: PairedFunctionRelationsProblem; forms: FormPair; proportional: boolean}) {
    return <div className="grid grid-cols-2 gap-3">
        {[data.first, data.second].map((rule, index) => <section key={index} className="rounded-lg border border-slate-200 bg-slate-50 p-3">
            <h2 className="mb-1 font-semibold">{proportional ? 'Trip' : 'Function'} {index + 1}</h2>
            <RepresentationCard rule={rule} form={forms[index]!} proportional={proportional} />
        </section>)}
    </div>;
}

function RateEvidence({rule, form, units = ''}: {rule: AffineRule; form: Representation; units?: string}) {
    const first = rule.points[0]!, last = rule.points.at(-1)!;
    const change = rule.slope > 0 ? 'an increase' : 'a decrease';
    const rate = `${rule.slope}${units}`;
    const firstOutput = first.y < 0 ? `(${first.y})` : first.y;
    switch (form) {
        case 'equation': return <span>The equation has a constant rate of {rate}{rule.slope === 0 ? ' because y is constant' : ', the coefficient of x'}.</span>;
        case 'description': return <span>The description gives {rule.slope === 0
            ? 'no change per input unit'
            : `${change} of ${Math.abs(rule.slope)} per input unit`}. Its rate is {rate}.</span>;
        case 'graph': return <span>Using the marked endpoints, rise ÷ run = ({last.y} − {firstOutput}) ÷ ({last.x} − {first.x}) = {rate}.</span>;
        case 'table': return <span>From the first and last rows, ({last.y} − {firstOutput}) ÷ ({last.x} − {first.x}) = {rate}.</span>;
    }
}

type Props = {data: PairedFunctionRelationsProblem; forms: FormPair; seed: number; solved: boolean};

export function ProportionalRateComparison({data, forms, seed, solved}: Props) {
    const displayed = assignForms(forms, seed);
    return <ExerciseCard title="Compare two proportional relationships">
        <p>Two trips move at constant rates. Here x is time in hours and y is distance in kilometers. Compare their rates in kilometers per hour and explain how you got each rate.</p>
        <Cards data={data} forms={displayed} proportional />
        {solved && <WorkedAnswer>
            <p>Trip 1. <RateEvidence rule={data.first} form={displayed[0]} units=" km/h" /></p>
            <p>Trip 2. <RateEvidence rule={data.second} form={displayed[1]} units=" km/h" /></p>
            <p>{data.comparison === 0 ? 'The rates are equal.' : `Trip ${data.comparison > 0 ? 1 : 2} has the greater rate.`}</p>
        </WorkedAnswer>}
    </ExerciseCard>;
}

export function FunctionPropertyComparison({data, forms, seed, solved}: Props) {
    const rate = data.property === 'rate';
    const [start, end] = data.interval;
    const displayed = assignForms(forms, seed);
    return <ExerciseCard title="Compare two functions">
        <p>{rate ? `Compare the average rates of change from x = ${start} to x = ${end}.`
            : `From x = ${start} to x = ${end}, decide whether each function is increasing, decreasing, or constant and compare their behavior.`}
            {' Use both representations to support your comparison.'}</p>
        <Cards data={data} forms={displayed} proportional={false} />
        {solved && <WorkedAnswer>
            {rate ? <>
                <p>Function 1. <RateEvidence rule={data.first} form={displayed[0]} /></p>
                <p>Function 2. <RateEvidence rule={data.second} form={displayed[1]} /></p>
                <p>{data.comparison === 0 ? 'The rates are equal.' : `Function ${data.comparison > 0 ? 1 : 2} has the greater average rate.`}</p>
            </> : <>
                {[data.first, data.second].map((rule, index) => <p key={index}>Function {index + 1} is {rule.direction}.
                    {' '}<RateEvidence rule={rule} form={displayed[index]!} /></p>)}
                <p>{data.first.direction === data.second.direction ? 'Both have the same direction of change as x increases.' : 'The functions differ in how their outputs change as x increases.'}</p>
            </>}
        </WorkedAnswer>}
    </ExerciseCard>;
}
