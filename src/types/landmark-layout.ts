export type LandmarkId = 'gate' | 'oak' | 'pond' | 'fountain' | 'garden' | 'bench';
export type GridPoint = readonly [row: number, column: number];
export type CardinalDirection = 'north' | 'east' | 'south' | 'west';

export type LandmarkLayoutProblem = {
    kind: 'landmark-layout';
    size: 6;
    landmarks: Readonly<Record<LandmarkId, GridPoint>>;
    comparison: {
        clockwiseQuarterTurns: 1 | 3;
        references: readonly [LandmarkId, LandmarkId];
        candidates: readonly [LandmarkId, LandmarkId, LandmarkId];
        target: LandmarkId;
    };
    route: {
        start: LandmarkId;
        destination: LandmarkId;
        facing: CardinalDirection;
        firstDistance: 1 | 2;
        turn: 'left' | 'right';
        secondDistance: 1 | 2;
        visited: readonly GridPoint[];
    };
};

export const landmarkIds = ['gate', 'oak', 'pond', 'fountain', 'garden', 'bench'] as const satisfies readonly LandmarkId[];
export const compass = ['north', 'east', 'south', 'west'] as const satisfies readonly CardinalDirection[];

const boardDeltas = {
    north: [-1, 0], east: [0, 1], south: [1, 0], west: [0, -1]
} as const satisfies Record<CardinalDirection, GridPoint>;

export function rotateGridPoint(point: GridPoint, size: number, turns: number): GridPoint {
    let [row, column] = point;
    for (let step = 0; step < turns; step++) [row, column] = [column, size - 1 - row];
    return [row, column];
}

export function landmarkRouteCells(start: GridPoint, route: Omit<LandmarkLayoutProblem['route'], 'start' | 'destination' | 'visited'>): GridPoint[] {
    const heading = compass.indexOf(route.facing);
    const lastHeading = compass[(heading + (route.turn === 'left' ? 3 : 1)) % 4]!;
    const path: GridPoint[] = [start];
    for (const [direction, steps] of [[route.facing, route.firstDistance], [lastHeading, route.secondDistance]] as const) {
        const [rowDelta, columnDelta] = boardDeltas[direction];
        for (let step = 0; step < steps; step++) {
            const [lastRow, lastColumn] = path.at(-1)!;
            path.push([lastRow + rowDelta, lastColumn + columnDelta]);
        }
    }
    return path;
}
