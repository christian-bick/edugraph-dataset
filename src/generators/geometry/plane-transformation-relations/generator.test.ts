import {describe, expect, it} from 'vitest';
import {setSeed} from '../../../lib/random.ts';
import type {PlaneCoordinatePair} from '../../../types/geometry-problems.ts';
import {PlaneTransformationRelationsGenerator, transformPoint} from './generator.ts';

const generator = new PlaneTransformationRelationsGenerator();
const distance = (p: PlaneCoordinatePair, q: PlaneCoordinatePair) => Math.hypot(p[0] - q[0], p[1] - q[1]);

it.each(['dilation-lines','dilation-segments'] as const)('includes an enlargement and a reduction for %s',relation=>{
    expect(()=>generator.generate({relation,motionKinds:['rotation']})).toThrow();
    for(let seed=0;seed<24;seed++){
        setSeed(seed);const data=generator.generate({relation,motionKinds:['dilation']})!.data;
        const ratios=[];
        for(const t of data.trials){
            const m=t.motions[0]!,source=t.stages[0]!,image=t.stages[1]!,e=t.dilationEvidence!;
            if(m.kind!=='dilation')throw new Error('Expected dilation.');
            expect(image).toEqual(source.map(point=>transformPoint(point,m)));ratios.push(m.scale);
            if(e.kind==='line-incidence'){
                const normal=(p:PlaneCoordinatePair)=>e.normal[0]*p[0]+e.normal[1]*p[1];
                expect(source.map(normal)).toEqual([0,0,e.sourceOffset,e.sourceOffset]);expect(image.map(normal)).toEqual([0,0,e.imageOffset,e.imageOffset]);
                expect(e.sourceOffset).not.toBe(e.imageOffset);
            }else{
                expect(distance(image[0]!,image[1]!)/distance(source[0]!,source[1]!)).toBeCloseTo(e.ratio,9);
                expect(e.ratio).toBe(m.scale);
            }
        }
        expect(ratios.sort()).toEqual([.5,2]);
    }
});

describe('PlaneTransformationRelationsGenerator', () => {
    it('can transform a point through each canonical motion exactly', () => {
        expect(transformPoint([6, 8], {kind: 'rotation', quarterTurns: 1})).toEqual([-8, 6]);
        expect(transformPoint([6, 8], {kind: 'rotation', quarterTurns: 2})).toEqual([-6, -8]);
        expect(transformPoint([6, 8], {kind: 'rotation', quarterTurns: 3})).toEqual([8, -6]);
        expect(transformPoint([6, 8], {kind: 'reflection', axis: 'x'})).toEqual([6, -8]);
        expect(transformPoint([6, 8], {kind: 'reflection', axis: 'y'})).toEqual([-6, 8]);
        expect(transformPoint([6, 8], {kind: 'reflection', axis: 'y=x'})).toEqual([8, 6]);
        expect(transformPoint([6, 8], {kind: 'reflection', axis: 'y=-x'})).toEqual([-8, -6]);
        expect(transformPoint([6, 8], {kind: 'translation', offset: [1, -3]})).toEqual([7, 5]);
        expect(transformPoint([6, 8], {kind: 'dilation', scale: 0.5})).toEqual([3, 4]);
    });

    it.each(['line', 'segment', 'angle', 'parallel'] as const)('supplies repeated nondegenerate %s trials', relation => {
        const distinctSources = new Set<string>();
        const polygons = (points: readonly PlaneCoordinatePair[]) => points.map(point => point.join(',')).sort();
        for (const kind of ['reflection', 'rotation', 'translation'] as const) {
            const settings = new Set<string>();
            for (let seed = 0; seed < 32; seed++) {
                setSeed(`${relation}-${kind}-${seed}`);
                const {data} = generator.generate({relation, motionKinds: [kind]})!;
                expect(data.trials).toHaveLength(2);
                expect(polygons(data.trials[0]!.stages[0]!)).not.toEqual(polygons(data.trials[1]!.stages[0]!));
                for (const {motions, stages, correspondingMeasures} of data.trials) {
                    const [source, image] = stages;
                    expect(image).toEqual(source!.map(p => transformPoint(p, motions[0]!)));
                    expect(polygons(source!)).not.toEqual(polygons(image!));
                    expect(correspondingMeasures[0]).toBe(correspondingMeasures[1]);
                    if (relation === 'segment') {
                        for (const points of stages) {
                            expect(points.every(([x]) => x === 0)).toBe(false);
                            expect(points.every(([, y]) => y === 0)).toBe(false);
                        }
                    }
                    distinctSources.add(JSON.stringify(polygons(source!)));
                    settings.add(JSON.stringify(motions[0]));
                }
            }
            expect(settings.size).toBeGreaterThanOrEqual(kind === 'reflection' ? 4 : 3);
        }
        expect(distinctSources.size).toBeGreaterThan(32);
    });

    it('retains the common side ratio through all stages of a nonunit similarity', () => {
        for (let seed = 0; seed < 36; seed++) {
            setSeed(`similarity-${seed}`);
            const {data} = generator.generate({relation: 'similarity',
                motionKinds: ['dilation', 'rotation', 'reflection', 'translation']})!;
            const trial = data.trials[0]!;
            const scale = trial.motions[0]!;
            expect(scale.kind).toBe('dilation');
            if (scale.kind !== 'dilation') throw new Error('Dilation must open this sequence');
            const start = trial.stages[0]!, end = trial.stages.at(-1)!;
            for (const [a, b] of [[0, 1], [1, 2], [0, 2]] as const) {
                expect(distance(end[a]!, end[b]!)).toBeCloseTo(scale.scale * distance(start[a]!, start[b]!));
            }
        }
    });

    it.each(['congruence', 'coordinates', 'similarity'] as const)('draws varied scalene figures for %s', relation => {
        const shapes = new Set<string>();
        for (let seed = 0; seed < 40; seed++) {
            setSeed(`${relation}-${seed}`);
            const {data} = generator.generate({relation, motionKinds: [relation === 'similarity' ? 'dilation' : 'reflection']})!;
            const [a, b, c] = data.trials[0]!.stages[0]!;
            const lengths = [distance(a!, b!), distance(b!, c!), distance(a!, c!)];
            expect(new Set(lengths).size).toBe(3);
            shapes.add(JSON.stringify(lengths.sort((x, y) => x - y)));
        }
        expect(shapes.size).toBeGreaterThan(6);
    });

    it('rejects a dilation used to establish congruence', () => {
        expect(() => generator.generate({relation: 'congruence', motionKinds: ['dilation']})).toThrow();
    });

    it('can conceal both a valid rigid alignment and a dilation that changes lengths', () => {
        const decisions = new Set<boolean>();
        for (let seed = 0; seed < 40; seed++) {
            setSeed(`congruence-decision-${seed}`);
            const {data} = generator.generate({relation: 'congruence-decision', motionKinds: 'concealed'})!;
            const trial = data.trials[0]!;
            const [source, image] = trial.stages;
            const sameLength = distance(source![0]!, source![1]!) === distance(image![0]!, image![1]!);
            expect(sameLength).toBe(trial.motions[0]!.kind !== 'dilation');
            decisions.add(sameLength);
        }
        expect(decisions).toEqual(new Set([true, false]));
    });

    it('rejects an empty motion sequence independently of its relation', () => {
        expect(() => generator.generate({relation: 'line', motionKinds: []} as never)).toThrow();
    });
});
