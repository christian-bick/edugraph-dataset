import type {SolidMeasurementGeometry, SolidMeasurementObject, SolidMeasurementSceneProblem} from '../../../types/solid-measurement-scene.ts';
import type {MeasurementRecordRow} from './digital-measurement-types.ts';

export type SolidReference = 'base' | 'height' | 'apex' | 'center' | 'radius-point';
type SolidFigure = SolidMeasurementGeometry['figure'];

export const constructionTools: Readonly<Record<SolidFigure, string>> = {
    'rectangular-prism': 'Construct prism', 'square-pyramid': 'Construct pyramid',
    cylinder: 'Construct cylinder', cone: 'Construct cone', sphere: 'Construct sphere'
};

export const solidReferenceLabels: Readonly<Record<SolidReference, string>> = {
    base: 'Base', height: 'Height point', apex: 'Apex', center: 'Center', 'radius-point': 'Point on sphere'
};

export function solidReferences(geometry: SolidMeasurementGeometry): readonly [SolidReference, SolidReference] {
    if (geometry.figure === 'sphere') return ['center', 'radius-point'];
    return ['base', geometry.figure === 'cone' || geometry.figure === 'square-pyramid' ? 'apex' : 'height'];
}

export type SolidMeasurementWorkspace = Readonly<{
    references: readonly SolidReference[];
    constructed: boolean;
    selectedObject: SolidMeasurementObject | null;
    dimensions: boolean;
    reported: boolean;
    record: readonly MeasurementRecordRow[];
    feedback: string;
}>;

export type SolidMeasurementAction =
    | {kind: 'reference'; reference: SolidReference}
    | {kind: 'construct'; figure: SolidFigure}
    | {kind: 'select' | 'measure'; object: SolidMeasurementObject}
    | {kind: 'dimensions' | 'reset'};

const empty: SolidMeasurementWorkspace = {
    references: [], constructed: false, selectedObject: null, dimensions: false, reported: false, record: [], feedback: ''
};

export const solidMeasureName = (object: SolidMeasurementObject): string => object === 'surface' ? 'surface area' : 'volume';
export const solidObjectName = (object: SolidMeasurementObject): string => object === 'surface' ? 'Outer surface' : 'Enclosed interior';

function dimensionsOf(data: SolidMeasurementSceneProblem, object: SolidMeasurementObject): MeasurementRecordRow {
    const {geometry, lengthUnit: u} = data;
    const measure = (objects: string, output: string): MeasurementRecordRow => ({command: 'Measure dimensions', objects, output});
    switch (geometry.figure) {
        case 'rectangular-prism': return measure('Base edges and vertical height',
            `Width ${geometry.width} ${u}, depth ${geometry.depth} ${u}, height ${geometry.height} ${u}`);
        case 'square-pyramid': return object === 'surface'
            ? measure('Base edge and slant height of a face', `Base side ${geometry.side} ${u}, slant height ${geometry.slantHeight} ${u}`)
            : measure('Base edge and perpendicular height', `Base side ${geometry.side} ${u}, height ${geometry.height} ${u}`);
        case 'cylinder': return measure('Base radius and perpendicular height', `Radius ${geometry.radius} ${u}, height ${geometry.height} ${u}`);
        case 'cone': return object === 'surface'
            ? measure('Base radius and slant height', `Radius ${geometry.radius} ${u}, slant height ${geometry.slantHeight} ${u}`)
            : measure('Base radius and perpendicular height', `Radius ${geometry.radius} ${u}, height ${geometry.height} ${u}`);
        case 'sphere': return measure('Center-to-surface radius', `Radius ${geometry.radius} ${u}`);
    }
}

function formula(geometry: SolidMeasurementGeometry, object: SolidMeasurementObject): string {
    const surface = object === 'surface';
    switch (geometry.figure) {
        case 'rectangular-prism': {
            const {width: w, depth: d, height: h} = geometry;
            return surface ? `2 × (${w} × ${d} + ${w} × ${h} + ${d} × ${h})` : `${w} × ${d} × ${h}`;
        }
        case 'square-pyramid': {
            const {side: s, height: h, slantHeight: l} = geometry;
            return surface ? `${s}² + 4 × (${s} × ${l} ÷ 2)` : `${s}² × ${h} ÷ 3`;
        }
        case 'cylinder': {
            const {radius: r, height: h} = geometry;
            return surface ? `2 × π × ${r}² + 2 × π × ${r} × ${h}` : `π × ${r}² × ${h}`;
        }
        case 'cone': {
            const {radius: r, height: h, slantHeight: l} = geometry;
            return surface ? `π × ${r}² + π × ${r} × ${l}` : `π × ${r}² × ${h} ÷ 3`;
        }
        case 'sphere': return surface ? `4 × π × ${geometry.radius}²` : `4 × π × ${geometry.radius}³ ÷ 3`;
    }
}

export function solidMeasurementReading(data: SolidMeasurementSceneProblem, object: SolidMeasurementObject): MeasurementRecordRow {
    const {numerator, denominator} = data.measures[object];
    const unit = `${data.lengthUnit}${object === 'surface' ? '²' : '³'}`;
    const curved = ['cylinder', 'cone', 'sphere'].includes(data.geometry.figure);
    const top = `${numerator}${curved ? 'π' : ''}`;
    const exact = denominator === 1 ? top : `${top}/${denominator}`;
    const approximation = (numerator / denominator * (curved ? Math.PI : 1)).toFixed(2);
    const result = curved || denominator !== 1 ? `${exact} ${unit} ≈ ${approximation} ${unit}` : `${exact} ${unit}`;
    return {command: `Measure ${solidMeasureName(object)}`, objects: solidObjectName(object),
        output: `${formula(data.geometry, object)} = ${result}`};
}

export function updateSolidMeasurement(data: SolidMeasurementSceneProblem, state: SolidMeasurementWorkspace,
    action: SolidMeasurementAction): SolidMeasurementWorkspace {
    switch (action.kind) {
        case 'reset': return empty;
        case 'reference': {
            if (state.constructed) return {...state, feedback: 'Reset the workspace to select different construction references.'};
            if (!solidReferences(data.geometry).includes(action.reference)) return state;
            const references = state.references.includes(action.reference) ? state.references.filter(id => id !== action.reference)
                : [...state.references, action.reference];
            return {...state, references, feedback: ''};
        }
        case 'construct': {
            if (state.constructed) return {...state, feedback: 'The solid is already constructed.'};
            if (action.figure !== data.geometry.figure) return {...state, feedback: 'Choose a construction tool for the stated solid.'};
            const expected = solidReferences(data.geometry);
            if (state.references.length !== expected.length || !expected.every((reference, index) => state.references[index] === reference)) {
                return {...state, feedback: `Select ${solidReferenceLabels[expected[0]].toLowerCase()} first, then ${solidReferenceLabels[expected[1]].toLowerCase()}.`};
            }
            return {...state, constructed: true, feedback: 'Solid constructed. Select the object to measure.',
                record: [{command: constructionTools[action.figure], objects: state.references.map(reference => solidReferenceLabels[reference]).join(' → '),
                    output: 'Solid constructed'}]};
        }
        case 'select': {
            if (!state.constructed) return {...state, feedback: 'Construct the solid before selecting a measurement object.'};
            if (state.selectedObject === action.object) return state;
            return {...state, selectedObject: action.object, dimensions: false, reported: false, feedback: 'Object selected.',
                record: [...state.record, {command: action.object === 'surface' ? 'Select outer surface' : 'Select enclosed interior',
                    objects: solidObjectName(action.object), output: 'Selected'}]};
        }
        case 'dimensions': {
            if (!state.selectedObject) return {...state, feedback: 'Select the outer surface or enclosed interior first.'};
            if (state.dimensions) return state;
            return {...state, dimensions: true, feedback: 'Dimensions recorded. Choose the measurement command.',
                record: [...state.record, dimensionsOf(data, state.selectedObject)]};
        }
        case 'measure': {
            if (state.selectedObject !== action.object) return {...state, feedback: 'Choose the command that measures your selected object.'};
            if (!state.dimensions) return {...state, feedback: 'Measure the dimensions before recording the result.'};
            if (state.reported) return state;
            const name = solidMeasureName(action.object);
            const feedback = action.object === data.goal ? `The ${name} is recorded.` : `The ${name} is recorded. Now measure the requested ${solidMeasureName(data.goal)}.`;
            return {...state, reported: true, feedback, record: [...state.record, solidMeasurementReading(data, action.object)]};
        }
    }
}

export function initialSolidMeasurement(data: SolidMeasurementSceneProblem, solution: boolean): SolidMeasurementWorkspace {
    if (!solution) return empty;
    const references = solidReferences(data.geometry).map((reference): SolidMeasurementAction => ({kind: 'reference', reference}));
    const actions: readonly SolidMeasurementAction[] = [...references, {kind: 'construct', figure: data.geometry.figure},
        {kind: 'select', object: data.goal}, {kind: 'dimensions'}, {kind: 'measure', object: data.goal}];
    return actions.reduce((state, action) => updateSolidMeasurement(data, state, action), empty);
}
