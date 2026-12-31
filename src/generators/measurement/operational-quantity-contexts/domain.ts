import {Area, Scope} from 'edugraph-ts';
import {requiredNumberLabels} from '../../../lib/fraction-claims.ts';
import {operandWidthLabels} from '../../operand-width-labels.ts';
import {measurementDivision, measurementProfiles, measurementRange} from '../operation-profiles.ts';

const counts = (min: number, max: number) => Array.from({length: max - min + 1}, (_, index) => min + index);

const boarding = measurementProfiles(counts(3, 18).flatMap(frontDoorEntries => counts(2, 16).map(rearDoorEntries =>
    ({frontDoorEntries, rearDoorEntries, passengerEntries: frontDoorEntries + rearDoorEntries}))),
({frontDoorEntries, rearDoorEntries, passengerEntries}) => [Area.Addition,
    ...measurementRange(frontDoorEntries, rearDoorEntries, passengerEntries),
    ...operandWidthLabels([frontDoorEntries, rearDoorEntries])]);

const seats = measurementProfiles(counts(1, 5).flatMap(numerator => counts(7, 12).map(scale => ({
    occupiedSeats: numerator * scale, usableSeats: (numerator + 1) * scale, numerator, denominator: numerator + 1
}))), ({occupiedSeats, usableSeats, numerator, denominator}) => [
    Area.RatioAntecedentInterpretation, Area.RatioConsequentInterpretation, Area.Division,
    ...measurementRange(occupiedSeats, usableSeats, numerator / denominator, 1),
    ...measurementDivision(occupiedSeats, usableSeats), ...operandWidthLabels([occupiedSeats, usableSeats]),
    ...requiredNumberLabels([{form: 'fraction', numerator, denominator}])
]);

const standing = measurementProfiles(counts(3, 6).flatMap(zoneLengthMetres => counts(2, 3).flatMap(zoneWidthMetres =>
    counts(2, 4).map(passengersPerSquareMetre => {
        const areaSquareMetres = zoneLengthMetres * zoneWidthMetres;
        return {zoneLengthMetres, zoneWidthMetres, areaSquareMetres, passengersPerSquareMetre,
            standingInZone: passengersPerSquareMetre * areaSquareMetres};
    }))), ({zoneLengthMetres, zoneWidthMetres, areaSquareMetres, standingInZone, passengersPerSquareMetre}) => [
    Area.UnitDimensionality, Area.Multiplication, Area.Division, Scope.MultiStep,
    ...measurementRange(zoneLengthMetres, zoneWidthMetres, areaSquareMetres, standingInZone, passengersPerSquareMetre),
    ...measurementDivision(standingInZone, areaSquareMetres),
    ...operandWidthLabels([zoneLengthMetres, zoneWidthMetres], [standingInZone, areaSquareMetres])
]);

export const transitProfiles = [
    ...boarding.map(group => ({...group, kind: 'boarding-count' as const})),
    ...seats.map(group => ({...group, kind: 'seat-occupancy' as const})),
    ...standing.map(group => ({...group, kind: 'standing-density' as const}))
];
