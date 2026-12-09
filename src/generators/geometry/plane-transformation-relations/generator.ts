import {transformPoint} from '../plane-motion-math.ts';
export {transformPoint} from '../plane-motion-math.ts';
import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {PlaneMotion, PlaneCoordinatePair, PlaneMotionTrial} from '../../../types/geometry-problems.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {PlaneTransformationProblem} from '../../../types/problems.ts';
import {
    PlaneTransformationRelationsGeneratorSchema,
    type PlaneTransformationRelationsGeneratorConfig
} from './spec.ts';

const id = 'plane-transformation-relations';
type Relation = PlaneTransformationProblem['relation'];

const distance = (a: PlaneCoordinatePair, b: PlaneCoordinatePair) => Math.hypot(b[0] - a[0], b[1] - a[1]);
const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));
const choose = <T>(values: readonly T[]): T => values[integer(0, values.length - 1)]!;
const add = ([x, y]: PlaneCoordinatePair, [a, b]: PlaneCoordinatePair, scale = 1): PlaneCoordinatePair =>
    [x + a * scale, y + b * scale];
const directions = [[2, 1], [1, 2], [2, -1], [1, -2]] as const;
const rayDirections = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]] as const;

function sourcePoints(relation: Relation): readonly PlaneCoordinatePair[] {
    switch (relation) {
        case 'line': {
            const middle = [integer(-2, 2), integer(-2, 2)] as const;
            const direction = choose(directions);
            return [add(middle, direction, -integer(1, 2)), middle, add(middle, direction, integer(1, 2))];
        }
        case 'segment': {
            const start = [integer(-4, 0), choose([-3, -2, -1, 1, 2, 3])] as const;
            const end = add(start, [1, 0], integer(3, 6));
            return random() < 0.5 ? [start, end] : [[start[1], start[0]], [end[1], end[0]]];
        }
        case 'angle': {
            const vertex = [integer(-2, 2), integer(-2, 2)] as const;
            const start = integer(0, 7);
            const end = (start + integer(1, 3)) % rayDirections.length;
            return [add(vertex, rayDirections[start]!, integer(3, 4)), vertex, add(vertex, rayDirections[end]!, integer(3, 4))];
        }
        case 'parallel': {
            const start = [integer(-3, -1), integer(-3, -1)] as const;
            const other = add(start, [0, integer(2, 4)]);
            const direction = choose(directions);
            return [start, add(start, direction, 2), other, add(other, direction, 2)];
        }
        default: {
            const base = integer(3, 5);
            const apex = choose(Array.from({length: base - 1}, (_, index) => index + 1).filter(offset => offset * 2 !== base));
            // A height greater than the base makes the base the shortest side.
            const height = base + integer(1, 2);
            const x = integer(-4, 0), y = integer(-3, 0);
            return [[x, y], [x + base, y], [x + apex, y + height]];
        }
    }
}

function drawMotion(kind: PlaneMotion['kind']): PlaneMotion {
    switch (kind) {
        case 'dilation': return {kind, scale: random() < 0.5 ? 0.5 : 2};
        case 'translation': return {kind, offset: [choose([-4, -3, -2, -1, 1, 2, 3, 4]), integer(-4, 4)]};
        case 'reflection': return {kind, axis: choose(['x', 'y', 'y=x', 'y=-x'] as const)};
        case 'rotation': return {kind, quarterTurns: choose([1, 2, 3] as const)};
    }
}

function crossFrom([x, y]: PlaneCoordinatePair, [a, b]: PlaneCoordinatePair, [c, d]: PlaneCoordinatePair): number {
    return (a - x) * (d - y) - (b - y) * (c - x);
}

function samePointSet(a: readonly PlaneCoordinatePair[], b: readonly PlaneCoordinatePair[]): boolean {
    return a.every(([x, y]) => b.some(([u, v]) => x === u && y === v));
}

function sameLine(a: PlaneCoordinatePair, b: PlaneCoordinatePair, c: PlaneCoordinatePair, d: PlaneCoordinatePair): boolean {
    return crossFrom(a, b, c) === 0 && crossFrom(a, b, d) === 0;
}

function usableTrial(relation: Relation, source: readonly PlaneCoordinatePair[], image: readonly PlaneCoordinatePair[]): boolean {
    if (samePointSet(source, image)) return false;
    if (relation === 'line') return !sameLine(source[0]!, source[2]!, image[0]!, image[2]!);
    if (relation === 'parallel') {
        return [0, 2].every(i => [0, 2].every(j => !sameLine(source[i]!, source[i + 1]!, image[j]!, image[j + 1]!)));
    }
    if (relation === 'segment') {
        // An axis-aligned segment should be visible beside the axis in both panels.
        return !([source, image].some(points => points.every(([x]) => x === 0) || points.every(([, y]) => y === 0)));
    }
    return true;
}

function measure(relation: Relation, points: readonly PlaneCoordinatePair[]): number {
    const [a, b, c] = points;
    if (relation !== 'angle') return distance(a!, b!);
    const dot = (a![0] - b![0]) * (c![0] - b![0]) + (a![1] - b![1]) * (c![1] - b![1]);
    return Math.round(Math.atan2(Math.abs(crossFrom(b!, a!, c!)), dot) * 180 / Math.PI);
}

function dilationTrials(lines:boolean):PlaneTransformationProblem{
    const factors=choose([[0.5,2],[2,0.5]] as const);
    const trials=factors.map(scale=>{
        const motion={kind:'dilation',scale} as const;
        if(lines){
            const d=choose(directions), normal:PlaneCoordinatePair=[-d[1],d[0]], offset=choose([-2,2]);
            const a=add([0,0],d,-2), b=add([0,0],d,2),shift:PlaneCoordinatePair=[0,offset];
            const source=[a,b,add(a,shift),add(b,shift)],image=source.map(p=>transformPoint(p,motion));
            const sourceOffset=normal[1]*offset;
            return {motions:[motion],stages:[source,image],correspondingMeasures:[distance(a,b),distance(image[0]!,image[1]!)],
                dilationEvidence:{kind:'line-incidence' as const,normal,sourceOffset,imageOffset:scale*sourceOffset}};
        }
        const a:PlaneCoordinatePair=[integer(-3,0),choose([-3,-2,1,2])], d=choose([[4,0],[0,4],[3,4],[-4,3]] as const),source=[a,add(a,d)],image=source.map(p=>transformPoint(p,motion));
        return {motions:[motion],stages:[source,image],correspondingMeasures:[distance(source[0]!,source[1]!),distance(image[0]!,image[1]!)],dilationEvidence:{kind:'segment-ratio' as const,ratio:scale}};
    });
    return {kind:id,relation:lines?'parallel':'segment',trials};
}

export class PlaneTransformationRelationsGenerator
implements ProblemGenerator<PlaneTransformationProblem, PlaneTransformationRelationsGeneratorConfig> {
    readonly type: AbstractProblem['type'] = 'shape';
    readonly schema = PlaneTransformationRelationsGeneratorSchema;

    generate(config: PlaneTransformationRelationsGeneratorConfig): ProblemStub<PlaneTransformationProblem> | null {
        validateConfigFields(id, config, ['relation', 'motionKinds']);
        const {relation, motionKinds} = config;
        if (!relation || !motionKinds?.length) throw new GeneratorValidationError(id, 'A relation and motion sequence are required.');
        if(relation==='dilation-lines'||relation==='dilation-segments'){
            if(motionKinds==='concealed'||motionKinds.length!==1||motionKinds[0]!=='dilation')throw new GeneratorValidationError(id,'The experiment requires a single dilation.');
            return {data:dilationTrials(relation==='dilation-lines')};
        }
        if ((motionKinds === 'concealed') !== (relation === 'congruence-decision')) {
            throw new GeneratorValidationError(id, 'Only the congruence decision conceals the motion.');
        }
        const kinds = motionKinds === 'concealed'
            ? [choose(['rotation', 'reflection', 'translation', 'dilation'] as const)]
            : motionKinds;
        const dilation = kinds.some(kind => kind === 'dilation');
        const experimental = relation === 'line' || relation === 'segment' || relation === 'angle' || relation === 'parallel';
        if (dilation !== (relation === 'similarity') && relation !== 'coordinates' && relation !== 'congruence-decision'
            || (experimental || relation === 'coordinates') && kinds.length !== 1) {
            throw new GeneratorValidationError(id, 'The transformation sequence must realize the selected relationship.');
        }
        const trialCount = experimental ? 2 : 1;
        const trials: PlaneMotionTrial[] = [];
        for (let attempt = 0; attempt < 24 && trials.length < trialCount; attempt++) {
            const motions = kinds.map(drawMotion);
            const source = sourcePoints(relation);
            const stages = [source];
            for (const motion of motions) stages.push(stages.at(-1)!.map(point => transformPoint(point, motion)));
            if (experimental && (!usableTrial(relation, source, stages[1]!)
                || trials.some(trial => samePointSet(trial.stages[0]!, source)))) continue;
            trials.push({motions, stages, correspondingMeasures: stages.map(points => measure(relation, points))});
        }
        if (trials.length < trialCount) return null;
        return {data: {kind: id, relation, trials}};
    }
}
