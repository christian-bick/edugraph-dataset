/** A pilot record for one eastbound weekday departure in the observation window. */
export type OperationalQuantityContextProblem = Readonly<{
    station: string;
    windowStartMinute: number;
    windowEndMinute: number;
    service: 'weekday-eastbound';
}> & (
    | Readonly<{
        kind: 'boarding-count';
        observation: 'doors-open-to-close';
        frontDoorEntries: number;
        rearDoorEntries: number;
        exits: number;
        passengerEntries: number;
    }>
    | Readonly<{
        kind: 'seat-occupancy';
        observation: 'doors-close';
        occupiedSeats: number;
        usableSeats: number;
        standingPassengers: number;
        occupancy: Readonly<{numerator: number; denominator: number}>;
    }>
    | Readonly<{
        kind: 'standing-density';
        observation: 'doors-close';
        standingInZone: number;
        zoneLengthMetres: number;
        zoneWidthMetres: number;
        seatedOutsideZone: number;
        areaSquareMetres: number;
        passengersPerSquareMetre: number;
    }>
);
