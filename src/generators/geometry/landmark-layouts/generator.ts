import {random} from '../../../lib/random.ts';
import {compass, landmarkRouteCells, rotateGridPoint} from '../../../types/landmark-layout.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {LandmarkLayoutProblem} from '../../../types/problems.ts';
import {type LandmarkLayoutsGeneratorConfig, LandmarkLayoutsGeneratorSchema} from './spec.ts';

const size = 6;
const references = ['gate', 'oak'] as const;
const baseCandidates = ['fountain', 'pond', 'bench'] as const;
const base = {gate: [4, 1], oak: [1, 1], pond: [1, 4], fountain: [2, 3], garden: [5, 5], bench: [3, 5]} as const satisfies LandmarkLayoutProblem['landmarks'];

export class LandmarkLayoutsGenerator implements ProblemGenerator<LandmarkLayoutProblem, LandmarkLayoutsGeneratorConfig> {
    type = 'shape' as const;
    schema = LandmarkLayoutsGeneratorSchema;

    generate(): ProblemStub<LandmarkLayoutProblem> {
        const turns = Math.floor(random() * 4);
        const mirrored = random() < 0.5;
        const clockwiseQuarterTurns = random() < 0.5 ? 1 : 3;
        const target = baseCandidates[Math.floor(random() * baseCandidates.length)]!;
        const destination = baseCandidates[Math.floor(random() * baseCandidates.length)]!;
        const offset = Math.floor(random() * baseCandidates.length);
        const candidates = [baseCandidates[offset]!, baseCandidates[(offset + 1) % 3]!, baseCandidates[(offset + 2) % 3]!] as const;
        const point = ([row, column]: readonly [number, number]) => rotateGridPoint([row, mirrored ? size - 1 - column : column], size, turns);
        const landmarks = {
            gate: point(base.gate), oak: point(base.oak), pond: point(base.pond),
            fountain: point(base.fountain), garden: point(base.garden), bench: point(base.bench)
        };
        [landmarks[destination], landmarks.fountain] = [landmarks.fountain, landmarks[destination]];
        const route = {facing: compass[((mirrored ? 3 : 1) + turns) % 4]!,
            firstDistance: 2, turn: mirrored ? 'right' : 'left', secondDistance: 2} as const;
        return {data: {kind: 'landmark-layout', size, landmarks,
            comparison: {clockwiseQuarterTurns, references, candidates, target},
            route: {...route, start: 'gate', destination, visited: landmarkRouteCells(landmarks.gate, route)}}};
    }
}
