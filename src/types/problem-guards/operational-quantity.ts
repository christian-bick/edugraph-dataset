import type {OperationalQuantityContextProblem} from '../operational-quantity-problems.ts';
import {isRecord, isSafeInteger, isTrimmedNonemptyString} from './values.ts';

const count = (value: unknown): value is number => isSafeInteger(value) && value >= 0;
const positive = (value: unknown): value is number => count(value) && value > 0;

export function isOperationalQuantityContext(data: unknown): data is OperationalQuantityContextProblem {
    if (!isRecord(data) || !isTrimmedNonemptyString(data.station) || data.service !== 'weekday-eastbound'
        || !count(data.windowStartMinute) || !positive(data.windowEndMinute)
        || data.windowStartMinute >= data.windowEndMinute || data.windowEndMinute >= 24 * 60) return false;
    switch (data.kind) {
        case 'boarding-count':
            return data.observation === 'doors-open-to-close' && count(data.frontDoorEntries) && count(data.rearDoorEntries)
                && count(data.exits) && count(data.passengerEntries) && data.passengerEntries === data.frontDoorEntries + data.rearDoorEntries;
        case 'seat-occupancy': {
            const fraction = data.occupancy;
            return data.observation === 'doors-close' && positive(data.occupiedSeats) && positive(data.usableSeats)
                && data.occupiedSeats < data.usableSeats && positive(data.standingPassengers) && isRecord(fraction)
                && positive(fraction.numerator) && positive(fraction.denominator)
                && data.occupiedSeats * fraction.denominator === data.usableSeats * fraction.numerator;
        }
        case 'standing-density':
            return data.observation === 'doors-close' && count(data.standingInZone) && count(data.seatedOutsideZone)
                && positive(data.zoneLengthMetres) && positive(data.zoneWidthMetres) && positive(data.areaSquareMetres)
                && data.areaSquareMetres === data.zoneLengthMetres * data.zoneWidthMetres
                && count(data.passengersPerSquareMetre) && data.standingInZone === data.areaSquareMetres * data.passengersPerSquareMetre;
        default: return false;
    }
}
