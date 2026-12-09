import type {ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import type {OperationalQuantityContextProblem} from '../../../../types/problems.ts';
import {isOperationalQuantityContext} from '../../../../types/problem-guards/operational-quantity.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {ModelQuantityDefinitionViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const id = 'model-quantity-definition';

function time(minute: number): string {
    const hour = Math.floor(minute / 60);
    return `${hour % 12 || 12}:${String(minute % 60).padStart(2, '0')} ${hour < 12 ? 'am' : 'pm'}`;
}

function observationCard(data: OperationalQuantityContextProblem): {
    goal: string; readings: [string, string | number][]; extension: string; definition: ReactNode;
} {
    switch (data.kind) {
        case 'boarding-count':
            return {
                goal: 'Compare how many passengers board each train at this stop. All passengers use one of two doors.',
                readings: [['Passenger entries at the front door', data.frontDoorEntries],
                    ['Passenger entries at the rear door', data.rearDoorEntries], ['Passenger exits at both doors', data.exits]],
                extension: '',
                definition: <>
                    <p>For each qualifying train, tally every inward passenger crossing once at either door, from opening to closing.
                        Add the two tallies. Both doors contribute to boarding demand. Exits measure people leaving.</p>
                    <p>{data.frontDoorEntries} + {data.rearDoorEntries} = <strong>{data.passengerEntries} passenger entries on this departure.</strong></p>
                </>
            };
        case 'seat-occupancy':
            return {
                goal: 'Compare how fully passenger seats are used in cars with different seating capacities.',
                readings: [['Usable passenger seats', data.usableSeats], ['Passengers standing', data.standingPassengers],
                    ['Usable seats occupied by passengers', data.occupiedSeats]],
                extension: ' Explain the meaning of the numerator, the denominator and a ratio of one.',
                definition: <>
                    <p>In each car, count seats occupied by passengers when the doors close. Divide by the total usable passenger seats
                        in that car at that instant. The numerator counts seats in use. The denominator accounts for how many could be used.
                        Standing passengers occupy no seat.</p>
                    <p>{data.occupiedSeats}/{data.usableSeats} = <strong>{data.occupancy.numerator}/{data.occupancy.denominator} of the usable seats are occupied.</strong>
                        {' '}A ratio of 1 means every usable seat is occupied.</p>
                </>
            };
        case 'standing-density':
            return {
                goal: 'Compare crowding in unobstructed rectangular standing zones of different sizes, one zone per car.',
                readings: [['Passengers standing inside the zone', data.standingInZone], ['Usable zone length', `${data.zoneLengthMetres} m`],
                    ['Passengers seated outside the zone', data.seatedOutsideZone], ['Usable zone width', `${data.zoneWidthMetres} m`]],
                extension: ' Derive the units of your measure from the recorded units.',
                definition: <>
                    <p>At door closing, count passengers standing inside each marked zone. Divide by its usable floor area so different
                        sizes can be compared. Passengers seated outside the zone take up none of its standing space.</p>
                    <p>Area = {data.zoneLengthMetres} m × {data.zoneWidthMetres} m = {data.areaSquareMetres} m².
                        The unit is passengers ÷ (m × m), or passengers/m².</p>
                    <p>{data.standingInZone} passengers ÷ {data.areaSquareMetres} m² = <strong>{data.passengersPerSquareMetre} passengers/m².</strong></p>
                </>
            };
    }
}

export function ModelQuantityDefinitionCore({payload}: {payload: ViewRenderPayload<typeof id>}) {
    const {data} = payload.problem;
    validateProblemData(id, data, ['kind', 'station', 'windowStartMinute', 'windowEndMinute', 'service', 'observation']);
    if (!isOperationalQuantityContext(data)) throw new ViewValidationError(id, 'Expected a consistent pilot record and observation window.');
    const card = observationCard(data);
    return <main className="w-[660px] max-w-[96vw] space-y-3 rounded-xl border border-slate-200 bg-white p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">Define a measure for the transit study</h1>
        <p>{card.goal}</p>
        <p>Study eastbound departures from {data.station} on weekdays, from {time(data.windowStartMinute)} up to
            but excluding {time(data.windowEndMinute)}. {data.observation === 'doors-open-to-close'
                ? 'Observers record crossings while the doors are open.' : 'Observers record each car separately as the doors close.'}</p>
        <table className="w-full border-collapse text-base">
            <caption className="bg-slate-100 px-3 py-1 text-left font-semibold">Pilot record for one {data.kind === 'boarding-count' ? 'train' : 'car'}</caption>
            <tbody>{card.readings.map(([label, reading]) => <tr key={label} className="border-b border-slate-200">
                <th scope="row" className="px-3 py-1 text-left font-normal">{label}</th>
                <td className="px-3 py-1 text-right font-semibold">{reading}</td>
            </tr>)}</tbody>
        </table>
        {payload.isSolutionView ? <section className="space-y-2 rounded-lg border border-emerald-500 bg-emerald-50 p-3 text-emerald-950">
            <h2 className="font-semibold">One possible definition</h2>{card.definition}
        </section> : <p>Define a measure another observer could reproduce. Specify whom and when to count, how to combine the observations,
            and why you would include or leave out particular records. Demonstrate your rule on the pilot record.{card.extension}</p>}
    </main>;
}

export const ModelQuantityDefinition = withConfig(ModelQuantityDefinitionViewSchema, ModelQuantityDefinitionCore);
let root: ReturnType<typeof createRoot> | undefined;
if (typeof window !== 'undefined') window.renderView = (payload: ViewRenderPayload<typeof id>) => {
    const container = document.getElementById('view');
    if (!container) return;
    root ??= createRoot(container);
    root.render(<ModelQuantityDefinition payload={payload}/>);
};
