import {random} from '../../../lib/random.ts';

const cells = [[0, 0], [0, 1], [1, 0], [1, 1]] as const;
export type TwoWayTableCell = typeof cells[number];

export function selectTwoWayTableCell(): TwoWayTableCell {
    return cells[Math.floor(random() * cells.length)]!;
}
