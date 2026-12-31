import type {PlaneMeasurementGeometry, PlaneMeasurementObject, PlaneMeasurementPoint, PlaneMeasurementPointId,
    PlaneMeasurementSceneProblem} from '../../../types/plane-measurement-scene.ts';
import type {MeasurementRecordRow} from './digital-measurement-types.ts';

export type PlaneMeasurementWorkspace = Readonly<{
    points: readonly PlaneMeasurementPointId[];
    constructed: boolean;
    selectedObject: PlaneMeasurementObject | null;
    dimensions: boolean;
    reported: boolean;
    record: readonly MeasurementRecordRow[];
    feedback: string;
}>;

export type PlaneMeasurementAction =
    | {kind: 'point'; point: PlaneMeasurementPointId}
    | {kind: 'construct'; tool: 'polygon' | 'circle'}
    | {kind: 'select' | 'measure'; object: PlaneMeasurementObject}
    | {kind: 'dimensions' | 'reset'};

const empty: PlaneMeasurementWorkspace = {
    points: [], constructed: false, selectedObject: null, dimensions: false, reported: false, record: [], feedback: ''
};

export const constructionPoints = (geometry: PlaneMeasurementGeometry): readonly PlaneMeasurementPoint[] => geometry.figure === 'circle'
    ? [geometry.center, geometry.pointOnCircle] : geometry.vertices;

export function measurementName(data: PlaneMeasurementSceneProblem, object: PlaneMeasurementObject): string {
    return object === 'region' ? 'area' : data.geometry.figure === 'circle' ? 'circumference' : 'perimeter';
}

export function measurementObjectName(data: PlaneMeasurementSceneProblem, object: PlaneMeasurementObject): string {
    const {geometry} = data;
    if (geometry.figure === 'circle') return object === 'region' ? 'Disk with center O' : 'Circle with center O';
    const points = geometry.vertices.map(({id}) => id).join('');
    return `${object === 'region' ? 'Region' : 'Boundary'} ${points}`;
}

function dimensionsOf(data: PlaneMeasurementSceneProblem, object: PlaneMeasurementObject): MeasurementRecordRow {
    const {geometry, lengthUnit} = data;
    if (geometry.figure === 'rectangle') {
        return {command: 'Measure dimensions', objects: 'Side AB and side BC',
            output: `AB = ${geometry.width} ${lengthUnit}, BC = ${geometry.height} ${lengthUnit}`};
    }
    if (geometry.figure === 'circle') {
        return {command: 'Measure radius', objects: 'Radius OR', output: `OR = ${geometry.radius} ${lengthUnit}`};
    }
    const [ab, bc, ca] = geometry.sides;
    return object === 'region'
        ? {command: 'Measure dimensions', objects: 'Base AB and perpendicular height from C',
            output: `AB = ${ab} ${lengthUnit}, height = ${geometry.altitude} ${lengthUnit}`}
        : {command: 'Measure side lengths', objects: 'Sides AB, BC and CA',
            output: `AB = ${ab} ${lengthUnit}, BC = ${bc} ${lengthUnit}, CA = ${ca} ${lengthUnit}`};
}

function formula(data: PlaneMeasurementSceneProblem, object: PlaneMeasurementObject): string {
    const {geometry} = data;
    if (geometry.figure === 'rectangle') {
        const {width, height} = geometry;
        return object === 'region' ? `${width} × ${height}` : `2 × (${width} + ${height})`;
    }
    if (geometry.figure === 'circle') {
        return object === 'region' ? `π × ${geometry.radius}²` : `2 × π × ${geometry.radius}`;
    }
    return object === 'region' ? `(${geometry.sides[0]} × ${geometry.altitude}) ÷ 2` : geometry.sides.join(' + ');
}

export function measurementReading(data: PlaneMeasurementSceneProblem, object: PlaneMeasurementObject): MeasurementRecordRow {
    const coefficient = data.measures[object];
    const unit = object === 'region' ? `${data.lengthUnit}²` : data.lengthUnit;
    const output = data.geometry.figure === 'circle' ? `${coefficient}π ${unit} ≈ ${(coefficient * Math.PI).toFixed(2)} ${unit}`
        : `${coefficient} ${unit}`;
    return {command: `Measure ${measurementName(data, object)}`, objects: measurementObjectName(data, object),
        output: `${formula(data, object)} = ${output}`};
}

function validConstruction(data: PlaneMeasurementSceneProblem, points: readonly PlaneMeasurementPointId[]): boolean {
    const vertices = constructionPoints(data.geometry).map(({id}) => id);
    if (vertices.length !== points.length) return false;
    if (data.geometry.figure === 'circle') return points[0] === 'O' && points[1] === 'R';
    const start = vertices.indexOf(points[0]!);
    return [1, -1].some(direction => points.every((id, index) =>
        id === vertices[(start + direction * index + vertices.length) % vertices.length]));
}

export function updatePlaneMeasurement(data: PlaneMeasurementSceneProblem, state: PlaneMeasurementWorkspace,
    action: PlaneMeasurementAction): PlaneMeasurementWorkspace {
    switch (action.kind) {
        case 'reset': return empty;
        case 'point': {
            if (state.constructed) return {...state, feedback: 'Reset the workspace to choose new construction points.'};
            if (!constructionPoints(data.geometry).some(({id}) => id === action.point)) return state;
            const points = state.points.includes(action.point) ? state.points.filter(id => id !== action.point) : [...state.points, action.point];
            return {...state, points, feedback: ''};
        }
        case 'construct': {
            if (state.constructed) return {...state, feedback: 'The figure is already constructed.'};
            const tool = data.geometry.figure === 'circle' ? 'circle' : 'polygon';
            if (action.tool !== tool) return {...state, feedback: 'Choose a construction tool for the stated figure.'};
            if (!validConstruction(data, state.points)) {
                return {...state, feedback: tool === 'circle' ? 'Select the center first and then one point on the circle.'
                    : 'Select every vertex in order around the figure.'};
            }
            return {...state, constructed: true, feedback: 'Figure constructed. Select the object to measure.',
                record: [{command: `Construct ${tool}`, objects: state.points.join(' → '), output: `${data.geometry.figure} constructed`}]};
        }
        case 'select': {
            if (!state.constructed) return {...state, feedback: 'Construct the figure before selecting a measurement object.'};
            if (state.selectedObject === action.object) return state;
            return {...state, selectedObject: action.object, dimensions: false, reported: false, feedback: 'Object selected.',
                record: [...state.record, {command: action.object === 'region' ? 'Select interior' : 'Select boundary',
                    objects: measurementObjectName(data, action.object), output: 'Selected'}]};
        }
        case 'dimensions': {
            if (!state.selectedObject) return {...state, feedback: 'Select the region or boundary first.'};
            if (state.dimensions) return state;
            return {...state, dimensions: true, feedback: 'Dimensions recorded. Choose the measurement command.',
                record: [...state.record, dimensionsOf(data, state.selectedObject)]};
        }
        case 'measure': {
            if (state.selectedObject !== action.object) return {...state, feedback: 'Choose the command that measures your selected object.'};
            if (!state.dimensions) return {...state, feedback: 'Measure the dimensions before recording the result.'};
            if (state.reported) return state;
            const name = measurementName(data, action.object);
            const feedback = action.object === data.goal ? `The ${name} is recorded.` : `The ${name} is recorded. Now measure the requested ${measurementName(data, data.goal)}.`;
            return {...state, reported: true, feedback, record: [...state.record, measurementReading(data, action.object)]};
        }
    }
}

export function initialPlaneMeasurement(data: PlaneMeasurementSceneProblem, solution: boolean): PlaneMeasurementWorkspace {
    if (!solution) return empty;
    const points = constructionPoints(data.geometry).map(({id}): PlaneMeasurementAction => ({kind: 'point', point: id}));
    const actions: readonly PlaneMeasurementAction[] = [...points,
        {kind: 'construct', tool: data.geometry.figure === 'circle' ? 'circle' : 'polygon'},
        {kind: 'select', object: data.goal}, {kind: 'dimensions'}, {kind: 'measure', object: data.goal}];
    return actions.reduce((state, action) => updatePlaneMeasurement(data, state, action), empty);
}
