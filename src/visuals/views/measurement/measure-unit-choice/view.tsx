import {createRoot} from 'react-dom/client';
import {unitChoiceScales, type RepeatableUnitChoice, type ScaledUnitChoice, type TurnUnitChoice}
    from '../../../../types/measurement-unit-choice.ts';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {affineScalar} from '../../../../types/problem-guards/algebra-affine.ts';
import {compareScaleCounts, isMeasurementUnitChoiceProblem, repeatableUnitCounts} from '../../../../types/problem-guards/measurement-unit-choice.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {AssembledPrism} from '../../measure/volume-unit-cube-view.tsx';
import {exactNumericValue} from '../../operations/numerical-power-expression-format.tsx';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {withConfig} from '../../withConfig.tsx';
import {getNumericConversionUnitPresentation} from '../measure-conversion-helpers.ts';
import {MeasureUnitChoiceViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'measure-unit-choice';
const numeral = new Intl.NumberFormat('en-US');
const card = 'space-y-2 rounded-lg bg-slate-100 p-3';
const repeatedObjects = {
    strips: {
        measure: 'the length of a tabletop', standard: 'cm', tool: 'a ruler marked in centimeters',
        arranged: 'place equal strips end to end along the edge'
    },
    tiles: {
        measure: 'the area of a mat', standard: 'cm²', tool: 'square-centimeter grid paper',
        arranged: 'cover the mat with equal square tiles'
    },
    cubes: {
        measure: 'the volume of a box', standard: 'cm³', tool: 'standard cubic-centimeter blocks',
        arranged: 'fill the box with equal cubes'
    }
} as const;
const scaleContexts = {
    length: 'Record the length of a stage rail.',
    duration: 'Record the duration of a class trip.',
    mass: 'Record the mass of a packet of soil.',
    capacity: 'Record the amount held by a water container.',
    price: 'Record the price of an item for a checkout label.',
    area: 'Record the area of a wall panel to be painted.',
    volume: 'Record the volume of a storage crate.'
} as const;

function RepeatedPieces({data}: {data: RepeatableUnitChoice}) {
    const {extent, piece} = data;
    if (piece === 'cubes') return <AssembledPrism bounds={extent} compact />;
    const count = extent.columns * extent.rows;
    return <div role="img" aria-label={`${count} equal ${piece}`} className="mx-auto my-2 grid w-fit gap-0.5"
        style={{gridTemplateColumns: `repeat(${extent.columns}, minmax(0, 1fr))`}}>
        {Array.from({length: count}, (_, i) => <span key={i} data-role="repeatable-piece"
            className={piece === 'strips' ? 'h-5 w-6 rounded-sm border border-sky-700 bg-sky-200'
                : 'aspect-square w-8 rounded-sm border border-sky-700 bg-sky-200'} />)}
    </div>;
}

function RepeatableChoice({data, solved}: {data: RepeatableUnitChoice; solved: boolean}) {
    const {measure, standard, tool, arranged} = repeatedObjects[data.piece];
    const {count, standardCount} = repeatableUnitCounts(data);
    const available = data.available === 'calibrated';
    const pieces = `${count} ${data.piece} from the kit`;
    const standardMeasure = `${numeral.format(standardCount)} ${standard}`;
    return <>
        <p>To measure {measure}, the first team can {arranged}, using 1 kit piece at each position. The team also records the same measurement in standard units.</p>
        <div className="grid gap-3 sm:grid-cols-2" data-role="repeatable-unit-records">
            <section className={card}>
                <h2 className="font-semibold">Kit-piece record</h2>
                <p className="font-mono font-semibold">{pieces}</p>
                <RepeatedPieces data={data} />
            </section>
            <section className={card}>
                <h2 className="font-semibold">Standard-unit record</h2>
                <p className="font-mono font-semibold">{standardMeasure}</p>
            </section>
        </div>
        <p data-role="repeatable-unit-availability">The second team can use {available
            ? <>{tool}. The original kit pieces are kept with the first team.</>
            : <>equally sized spare {data.piece} from the same kit. Their only measuring materials are those pieces.</>}</p>
        <p>Send one record that the second team can use to reproduce the same measure. Choose the record and explain why it works with their materials.</p>
        {solved && <WorkedAnswer>
            <p data-role="unit-choice-worked"><strong>Send {available ? standardMeasure : pieces}.</strong> {available
                ? <>The standard units on {tool} have the same size used in the original measurement.
                    A count of kit pieces depends on having pieces of that particular size.</>
                : <>Each spare piece has the same size as its original. Repeating {count} pieces reproduces the measure.
                    Using {standard} directly would require access to a calibrated unit.</>}</p>
        </WorkedAnswer>}
    </>;
}

function ScaledChoice({data, solved}: {data: ScaledUnitChoice; solved: boolean}) {
    const pair = unitChoiceScales[data.scale];
    const larger = getNumericConversionUnitPresentation(pair.largerUnit);
    const smaller = getNumericConversionUnitPresentation(pair.smallerUnit);
    const {wholeLarge, exactLarge, preferred} = compareScaleCounts(data);
    const measure = `${numeral.format(data.smallerCount)} ${smaller.plural}`;
    const factor = numeral.format(pair.factor);
    return <>
        <section className={card} data-role="scale-choice-context">
            <p>{scaleContexts[data.scale]} The measured amount is <strong>{measure}</strong>.</p>
            <p className="font-mono">1 {larger.singular} = {factor} {smaller.plural}</p>
        </section>
        <p>The form accepts one whole-number count and one unit. Record the amount exactly. If both units work, use the smaller count.</p>
        <p data-role="scale-choice-options">Choose <strong>{larger.plural}</strong> or <strong>{smaller.plural}</strong>.
            Explain how the unit size affects the count and the precision.</p>
        {solved && <WorkedAnswer>
            <p data-role="unit-choice-worked"><strong>Use {preferred === 'larger' ? larger.plural : smaller.plural}.</strong> {exactLarge
                ? <> {numeral.format(wholeLarge)} {larger.plural} and {measure} are both exact.
                    Each {larger.singular} covers {factor} {smaller.plural}, so the same amount takes a smaller count in {larger.plural}.</>
                : <> The exact amount is {measure}. It falls between {wholeLarge} and {wholeLarge + 1} {larger.plural},
                    so a whole-{larger.singular} record would change the amount. The smaller unit preserves the exact count.</>}</p>
        </WorkedAnswer>}
    </>;
}

function TurnDiagram({degrees}: {degrees: number}) {
    const radians = degrees * Math.PI / 180;
    const x = 70 + 45 * Math.cos(radians), y = 62 - 45 * Math.sin(radians);
    return <svg viewBox="0 0 140 124" className="h-28 w-32 shrink-0" role="img" aria-label={`An angle of ${degrees} degrees`}>
        <circle cx="70" cy="62" r="45" fill="white" stroke="#94a3b8" />
        <path d={`M70 62 L115 62 A45 45 0 ${degrees > 180 ? 1 : 0} 0 ${x} ${y} Z`}
            fill="#bae6fd" stroke="#0369a1" strokeWidth="2" />
        <circle cx="70" cy="62" r="3" fill="#0369a1" />
    </svg>;
}

function TurnChoice({data, solved}: {data: TurnUnitChoice; solved: boolean}) {
    const {degrees, display} = data;
    const fraction = exactNumericValue(affineScalar(BigInt(degrees), 360n));
    return <>
        <section className={card + ' flex items-center gap-4'} data-role="turn-choice-context">
            <TurnDiagram degrees={degrees} />
            <div className="space-y-2">
                <p>The diagram shows a turntable's movement through <strong>{degrees}°</strong>, which is <strong>{fraction} of a full turn</strong>.</p>
                <p>1 full turn = 360°.</p>
            </div>
        </section>
        <p data-role="turn-recording-constraint">{display === 'degrees' ? 'The controller accepts only a whole number.'
            : 'The setup guide accepts a value below 1 for a movement shorter than a full rotation.'}</p>
        <p>Choose degrees or a fraction of a full turn for this purpose. Explain how the unit size affects the numerical value.</p>
        {solved && <WorkedAnswer>
            <p data-role="unit-choice-worked"><strong>{display === 'degrees' ? `Record ${degrees}°` : `Record ${fraction} of a turn`}.</strong>
                {' '}{display === 'degrees' ? <>The controller needs a whole number. The value {degrees} is whole, and {fraction} is a proper fraction.</>
                    : <>The guide needs a value below 1. The value {fraction} meets that constraint. The degree count {degrees} exceeds the limit.</>}</p>
            <p>A full turn contains 360 one-degree steps. This movement uses {degrees} degree units, so its value in full-turn units
                is {degrees}/360 = {fraction}. The larger unit gives a smaller numerical value for the same angle.</p>
        </WorkedAnswer>}
    </>;
}

export function MeasureUnitChoiceCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    if (!isMeasurementUnitChoiceProblem(data)) throw new ViewValidationError(id, 'The available units and measured quantity must agree.');
    const solved = payload.isSolutionView;
    return <ExerciseCard title="Choose a unit that fits the purpose">
        {data.kind === 'repeatable-unit-choice' ? <RepeatableChoice data={data} solved={solved} />
            : data.kind === 'scaled-unit-choice' ? <ScaledChoice data={data} solved={solved} />
            : <TurnChoice data={data} solved={solved} />}
    </ExerciseCard>;
}

export const MeasureUnitChoice = withConfig(MeasureUnitChoiceViewSchema, MeasureUnitChoiceCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<MeasureUnitChoice payload={payload} />);
};
