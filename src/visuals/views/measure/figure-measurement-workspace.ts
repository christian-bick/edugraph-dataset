import type {FigureMeasurementSceneProblem, FigureTriangleSide, FigureTrigonometricRatio} from '../../../types/figure-measurement-scene.ts';
import {exactSideValue, ratioSides} from '../../../types/problem-guards/figure-measurement-scene.ts';
import type {ExactTriangleSide} from '../../../types/right-triangle-ratio-problems.ts';
import type {MeasurementRecordRow} from './digital-measurement-types.ts';

export type FigureVertex = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export type FigureDerivation = 'pythagorean' | 'similarity' | FigureTrigonometricRatio;

export const derivationNames: Readonly<Record<FigureDerivation, string>> = {
    pythagorean: 'Pythagorean theorem', similarity: 'Similarity', sine: 'Sine', cosine: 'Cosine', tangent: 'Tangent'
};
const ratioWord = {sine: 'sin', cosine: 'cos', tangent: 'tan'} as const;
const primarySides = {adjacent: ['A', 'B'], opposite: ['B', 'C'], hypotenuse: ['A', 'C']} as const;
const secondarySides = {adjacent: ['D', 'E'], opposite: ['E', 'F'], hypotenuse: ['D', 'F']} as const;
const sides = ['adjacent', 'opposite', 'hypotenuse'] as const;

export const figureVertices = (data: FigureMeasurementSceneProblem): readonly FigureVertex[] =>
    data.method === 'similarity' ? ['A', 'B', 'C', 'D', 'E', 'F'] : ['A', 'B', 'C'];

export function targetFigureVertices(data: FigureMeasurementSceneProblem): readonly FigureVertex[] {
    if (data.goal.kind === 'angle') return data.method === 'similarity' ? ['E', 'D', 'F'] : ['B', 'A', 'C'];
    return (data.method === 'similarity' ? secondarySides : primarySides)[data.goal.side];
}

export const figureObjectName = (data: FigureMeasurementSceneProblem): string =>
    `${data.goal.kind === 'angle' ? 'Angle' : 'Segment'} ${targetFigureVertices(data).join('')}`;

const derivationOf = (data: FigureMeasurementSceneProblem): FigureDerivation => data.method === 'trigonometry' ? data.ratio : data.method;
const sideText = ({coefficient, radicand}: ExactTriangleSide): string => radicand === 1 ? String(coefficient) : `${coefficient}√${radicand}`;
const readingText = (data: FigureMeasurementSceneProblem, amount: number): string =>
    data.goal.kind === 'angle' ? `${amount.toFixed(2)}°` : `${amount.toFixed(2)} ${data.lengthUnit}`;

export function figureGivens(data: FigureMeasurementSceneProblem): readonly string[] {
    const first = (side: FigureTriangleSide) => `${primarySides[side].join('')} = ${sideText(data.triangle.sides[side])} ${data.lengthUnit}`;
    if (data.method === 'pythagorean') return sides.filter(side => side !== data.goal.side).map(first);
    if (data.method === 'similarity') {
        if (data.goal.kind === 'angle') return [
            'ABC and DEF are similar. A corresponds to D.',
            `Angle BAC = ${data.triangle.angleDegrees}°`, first('adjacent')
        ];
        return ['ABC and DEF are similar. A corresponds to D, B to E and C to F.',
            first('adjacent'), first(data.goal.side), `DE = ${sideText(data.image.sides.adjacent)} ${data.lengthUnit}`];
    }
    const [numerator, denominator] = ratioSides[data.ratio];
    return data.goal.kind === 'length' ? [`Angle BAC = ${data.triangle.angleDegrees}°`, first(denominator)] : [first(numerator), first(denominator)];
}

function exactAnswer(data: FigureMeasurementSceneProblem): string {
    if (data.goal.kind === 'angle') return readingText(data, data.goal.degrees);
    const exact = `${sideText(data.goal.exact)} ${data.lengthUnit}`;
    return data.goal.exact.radicand === 1 ? exact : `${exact} ≈ ${readingText(data, data.goal.toolValue)}`;
}

function proof(data: FigureMeasurementSceneProblem): string {
    const {triangle, goal} = data;
    const first = (side: FigureTriangleSide) => sideText(triangle.sides[side]);
    const subject = targetFigureVertices(data).join('');
    if (data.method === 'pythagorean') {
        if (data.goal.side === 'hypotenuse') return `${subject} = √(${first('adjacent')}² + ${first('opposite')}²) = ${exactAnswer(data)}.`;
        const given = data.goal.side === 'adjacent' ? 'opposite' : 'adjacent';
        return `${subject} = √(${first('hypotenuse')}² − ${first(given)}²) = ${exactAnswer(data)}.`;
    }
    if (data.method === 'similarity') {
        if (goal.kind === 'angle') return `Angles BAC and EDF correspond, so both measure ${triangle.angleDegrees}°.`;
        return `Scale factor DE ÷ AB = ${sideText(data.image.sides.adjacent)} ÷ ${first('adjacent')} = ${data.scale}. `
            + `${subject} = ${first(goal.side)} × ${data.scale} = ${exactAnswer(data)}.`;
    }
    const [numerator, denominator] = ratioSides[data.ratio];
    const ratio = ratioWord[data.ratio];
    const fraction = `${primarySides[numerator].join('')} ÷ ${primarySides[denominator].join('')}`;
    if (goal.kind === 'length') {
        return `${ratio}(θ) = ${fraction}. ${subject} = ${first(denominator)} × ${ratio}(${triangle.angleDegrees}°) = ${exactAnswer(data)}.`;
    }
    return `${ratio}(θ) = ${fraction} = ${first(numerator)} ÷ ${first(denominator)}. `
        + `θ = ${ratio}⁻¹(${first(numerator)} ÷ ${first(denominator)}) ≈ ${exactAnswer(data)}.`;
}

export type FigureMeasurementWorkspace = Readonly<{
    points: readonly FigureVertex[];
    constructed: boolean;
    method: FigureDerivation | null;
    calculation: number | null;
    measured: boolean;
    record: readonly MeasurementRecordRow[];
    feedback: string;
}>;

export type FigureMeasurementAction =
    | {kind: 'point'; point: FigureVertex}
    | {kind: 'construct' | 'measure'; tool: 'length' | 'angle'}
    | {kind: 'method'; method: FigureDerivation}
    | {kind: 'record'; input: string; work: string; solution?: boolean}
    | {kind: 'reset'};

const empty: FigureMeasurementWorkspace = {
    points: [], constructed: false, method: null, calculation: null, measured: false, record: [], feedback: ''
};

function isTargetSelection(data: FigureMeasurementSceneProblem, points: readonly FigureVertex[]): boolean {
    const expected = targetFigureVertices(data);
    return points.length === expected.length && [expected, [...expected].reverse()].some(order =>
        order.every((point, index) => point === points[index]));
}

export function updateFigureMeasurement(data: FigureMeasurementSceneProblem, state: FigureMeasurementWorkspace,
    action: FigureMeasurementAction): FigureMeasurementWorkspace {
    switch (action.kind) {
        case 'reset': return empty;
        case 'point': {
            if (state.constructed) return {...state, feedback: 'Reset the workspace to choose new construction points.'};
            if (!figureVertices(data).includes(action.point)) return state;
            const points = state.points.includes(action.point) ? state.points.filter(point => point !== action.point) : [...state.points, action.point];
            return {...state, points, feedback: ''};
        }
        case 'construct': {
            if (state.constructed) return {...state, feedback: 'The required object is already constructed.'};
            if (data.goal.kind !== action.tool || !isTargetSelection(data, state.points)) {
                return {...state, feedback: data.goal.kind === 'length' ? 'Select the endpoints of the requested segment.'
                    : 'Select the three points in angle order, with the angle vertex in the middle.'};
            }
            return {...state, constructed: true, feedback: 'Construction recorded. Choose a method and record your calculation.',
                record: [{command: action.tool === 'length' ? 'Draw segment' : 'Construct angle',
                    objects: state.points.join(' → '), output: `${figureObjectName(data)} constructed`}]};
        }
        case 'method': {
            if (!state.constructed) return {...state, feedback: 'Construct the segment or angle before recording a calculation.'};
            if (state.method === action.method) return state;
            return {...state, method: action.method, calculation: null, measured: false, record: state.record.slice(0, 1),
                feedback: `${derivationNames[action.method]} selected. Enter your calculated value.`};
        }
        case 'record': {
            const method = derivationOf(data);
            if (state.method !== method) return {...state, feedback: 'Choose a method that relates the givens to the requested measure.'};
            if (!action.solution && !action.work.trim()) return {...state, feedback: 'Write the calculation you used.'};
            const amount = Number(action.input);
            if (!Number.isFinite(amount) || amount <= 0) return {...state, feedback: 'Enter a positive calculated value.'};
            const calculation = readingText(data, amount);
            return {...state, calculation: amount, measured: false, feedback: 'Calculation recorded. Check it with the measurement tool.',
                record: [...state.record.slice(0, 1), {command: `Calculate using ${derivationNames[method]}`,
                    objects: figureGivens(data).join(' · '), output: action.solution ? proof(data) : `${action.work.trim()} (${calculation})`}]};
        }
        case 'measure': {
            if (action.tool !== data.goal.kind) return {...state, feedback: 'Use the tool for the requested length or angle.'};
            if (state.calculation === null) return {...state, feedback: 'Record your calculated value before checking it with the tool.'};
            if (state.measured) return state;
            const reading = readingText(data, data.goal.toolValue);
            const agrees = readingText(data, state.calculation) === reading;
            const comparison = agrees ? 'Agrees to two decimal places.' : 'The readings differ. Recheck your calculation.';
            return {...state, measured: true, feedback: comparison, record: [...state.record,
                {command: action.tool === 'length' ? 'Measure length' : 'Measure angle', objects: figureObjectName(data),
                    output: `${reading}. ${comparison}`}]};
        }
    }
}

export function initialFigureMeasurement(data: FigureMeasurementSceneProblem, solution: boolean): FigureMeasurementWorkspace {
    if (!solution) return empty;
    const amount = data.goal.kind === 'length' ? exactSideValue(data.goal.exact) : data.goal.degrees;
    const points = targetFigureVertices(data).map((point): FigureMeasurementAction => ({kind: 'point', point}));
    const actions: readonly FigureMeasurementAction[] = [...points, {kind: 'construct', tool: data.goal.kind},
        {kind: 'method', method: derivationOf(data)}, {kind: 'record', input: String(amount), work: '', solution: true},
        {kind: 'measure', tool: data.goal.kind}];
    return actions.reduce((state, action) => updateFigureMeasurement(data, state, action), empty);
}
