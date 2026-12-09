import type {PlaneCoordinatePair as Pair} from '../../../types/geometry-problems.ts';

export const point = ([x, y]: Pair) => `(${x}, ${y})`;
export const squared = (n: number) => (n < 0 ? `(${n})²` : `${n}²`);
export function coordsEquation([a, b, c]: readonly [number, number, number]) {
    const term = (n: number, symbol: string) => (Math.abs(n) === 1 ? symbol : `${Math.abs(n)}${symbol}`);
    const x = a ? (a < 0 ? '−' : '') + term(a, 'x') : '';
    const y = b ? (b < 0 ? (x ? ' − ' : '−') : x ? ' + ' : '') + term(b, 'y') : '';
    return `${x}${y} = ${c}`;
}
export const slope = ([run, rise]: Pair) =>
    run === 0 ? 'undefined (vertical)' : rise === 0 ? '0 (horizontal)' : `${rise}/${run < 0 ? `(${run})` : run}`;
