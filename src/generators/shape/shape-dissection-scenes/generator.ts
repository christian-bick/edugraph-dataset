import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {ShapeDissectionSceneProblem} from '../../../types/problems.ts';
import {type RectangleCut, rectangleCutPieces, shapeCutSignature} from '../../../types/shape-dissection-scene.ts';
import {type ShapeDissectionScenesGeneratorConfig, ShapeDissectionScenesGeneratorSchema} from './spec.ts';

function closeNoncongruentCuts(height: number, cut: RectangleCut): readonly [RectangleCut, RectangleCut] {
    const nearby: RectangleCut[] = [];
    for (let left = 1; left < height - 1; left++) for (let right = left + 1; right < height; right++) nearby.push([left, right]);
    const distance = ([a, b]: RectangleCut) => Math.abs(a - cut[0]) + Math.abs(b - cut[1]);
    nearby.sort((a, b) => distance(a) - distance(b));
    const seen = new Set([shapeCutSignature(height, cut)]);
    const alternatives: RectangleCut[] = [];
    for (const candidate of nearby) {
        const signature = shapeCutSignature(height, candidate);
        if (seen.has(signature)) continue;
        seen.add(signature);
        alternatives.push(candidate);
        if (alternatives.length === 2) break;
    }
    return [alternatives[0]!, alternatives[1]!];
}

export class ShapeDissectionScenesGenerator implements ProblemGenerator<ShapeDissectionSceneProblem, ShapeDissectionScenesGeneratorConfig> {
    type = 'shape' as const;
    schema = ShapeDissectionScenesGeneratorSchema;

    generate(): ProblemStub<ShapeDissectionSceneProblem> {
        const width = 11 + Math.floor(random() * 4);
        const height = 7 + Math.floor(random() * 4);
        const left = 2 + Math.floor(random() * 2);
        const right = left + 2 + Math.floor(random() * (height - left - 2));
        const rectangleCut = [left, right] as const;
        const [first, second] = closeNoncongruentCuts(height, rectangleCut);
        const section = (cut: RectangleCut) => ({cut, pieces: rectangleCutPieces(width, height, cut)});
        return {data: {kind: 'rectangle-cut-prediction', width, height, rectangleCut,
            sections: [section(rectangleCut), section(first), section(second)]}};
    }
}
