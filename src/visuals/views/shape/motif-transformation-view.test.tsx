import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {MotifTransformationsGenerator} from '../../../generators/geometry/motif-transformations/generator.ts';
import {setSeed} from '../../../lib/random.ts';
import type {MotifTransformationProblem, OrnamentMotion} from '../../../types/geometry-problems.ts';
import {ShapeDescribePatternMotionCore} from './shape-describe-pattern-motion/view.tsx';
import {ShapeIdentifyPatternMotionCore} from './shape-identify-pattern-motion/view.tsx';

const generator = new MotifTransformationsGenerator();
const payload = (data: MotifTransformationProblem, isSolutionView: boolean, seed: number) => ({
    problem: {type: 'shape' as const, data, labels: []}, targetLabels: [], seed, isSolutionView
});

const recognize = (data: MotifTransformationProblem, solution: boolean, seed = 1): string => renderToStaticMarkup(
    <ShapeIdentifyPatternMotionCore config={{}} payload={{...payload(data, solution, seed), viewId: 'shape-identify-pattern-motion'}} />
);

const describeMotion = (data: MotifTransformationProblem, solution: boolean): string => renderToStaticMarkup(
    <ShapeDescribePatternMotionCore config={{}} payload={{...payload(data, solution, 1), viewId: 'shape-describe-pattern-motion'}} />
);

const motifShapes = (html: string): string[] => [...html.matchAll(/<g data-motif="\d"[^>]*><polygon points="([^"]+)"/g)]
    .map(([, points]) => points!);

const description = (motion: OrnamentMotion) => {
    switch (motion.kind) {
        case 'translation': return /Slide A (six|eight) grid squares to the (left|right) to reach B\./;
        case 'rotation': return /Turn A one quarter-turn (clockwise|counterclockwise) about the marked center to reach B\./;
        case 'reflection': return /Flip A across the vertical mirror line halfway between the motifs to reach B\./;
    }
};

describe('motions within a repeating ornament', () => {
    it.each([
        ['translation', 'slide-overlay'],
        ['rotation', 'turn-overlay'],
        ['reflection', 'flip-overlay']
    ] as const)('shows the same ornament in both tasks and reveals the %s guide only in solution', (motion, guide) => {
        setSeed(12);
        const {data} = generator.generate({motion});
        const identifyQuestion = recognize(data, false);
        const identifySolution = recognize(data, true);
        const describeQuestion = describeMotion(data, false);
        const describeSolution = describeMotion(data, true);

        expect(motifShapes(identifyQuestion)).toHaveLength(6);
        for (const html of [identifySolution, describeQuestion, describeSolution]) {
            expect(motifShapes(html)).toEqual(motifShapes(identifyQuestion));
            expect(html).toContain(`data-motif="${data.sourceIndex}" data-marked-motif="A"`);
            expect(html).toContain(`data-motif="${data.targetIndex}" data-marked-motif="B"`);
        }
        for (const question of [identifyQuestion, describeQuestion]) {
            expect(question).not.toMatch(/data-role="(slide|turn|flip)-overlay"/);
            expect(question).not.toContain('data-selected');
        }
        expect(identifyQuestion.match(/data-motion-choice/g)).toHaveLength(3);
        expect(identifySolution).toContain(`data-motion-choice="${motion}" data-selected="true"`);
        expect(identifySolution.match(/data-selected="true"/g)).toHaveLength(1);
        expect(describeQuestion).toContain('Give the direction and distance for a slide');
        expect(describeQuestion).not.toContain('data-motion-choice');
        expect(describeSolution).not.toContain('data-motion-choice');
        expect(describeSolution).toMatch(description(data.motion));
        expect(identifySolution).toContain(`data-role="${guide}"`);
        expect(describeSolution).toContain(`data-role="${guide}"`);
    });

    it('shows the actual slide distance and direction in a complete-sentence answer', () => {
        for (let seed = 0; seed < 8; seed++) {
            setSeed(seed);
            const {data} = generator.generate({motion: 'translation'});
            const motion = data.motion;
            if (motion.kind !== 'translation') throw new Error('Expected the translation fixture.');
            const distance = Math.abs(motion.offset[0]) === 6 ? 'six' : 'eight';
            const direction = motion.offset[0] < 0 ? 'left' : 'right';
            expect(describeMotion(data, true)).toContain(`Slide A ${distance} grid squares to the ${direction}`);
        }
    });

    it('varies answer positions without changing the operand geometry', () => {
        setSeed(42);
        const {data} = generator.generate({motion: 'reflection'});
        const first = recognize(data, false, 0);
        const second = recognize(data, false, 1);
        const optionOrder = (html: string) => [...html.matchAll(/data-motion-choice="([^"]+)"/g)].map(([, kind]) => kind);
        expect(optionOrder(first)).not.toEqual(optionOrder(second));
        expect(motifShapes(first)).toEqual(motifShapes(second));
    });

    it('rejects equal source and target marks in either task', () => {
        setSeed(8);
        const {data} = generator.generate({motion: 'reflection'});
        const invalid = {...data, targetIndex: data.sourceIndex};
        expect(() => recognize(invalid, false)).toThrow('exact rigid motion');
        expect(() => describeMotion(invalid, true)).toThrow('exact rigid motion');
    });
});
