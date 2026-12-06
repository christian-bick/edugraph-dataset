import {Ability, Area} from 'edugraph-ts';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import {RightPrismMeasuresGenerator} from '../../../generators/measurement/right-prism-measures/generator.ts';
import {RightPrismMeasuresGeneratorSchema, spec as producer} from '../../../generators/measurement/right-prism-measures/spec.ts';
import {spec as rectangular, VolumeRectangularPrismGeneratorSchema} from '../../../generators/measurement/volume-rectangular-prism/spec.ts';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {finalizeAnnotationLabels} from '../../../lib/final-annotations.ts';
import {generatePlannedDraw} from '../../../lib/planned-generation.ts';
import {setSeed} from '../../../lib/random.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {requireTargetLabels} from '../../../lib/target-policies.ts';
import {spec as wholeNumberVolumeSource} from '../../../spec/ccss/grade-05.ts';
import {spec as fractionalVolumeSource} from '../../../spec/ccss/grade-06.ts';
import {implementationTodos, spec as activeTargets} from '../../../spec/ccss/grade-07.ts';
import {isRightPrismMeasuresProblem} from '../../../types/problem-guards/right-prism-measures.ts';
import {spec as surfaceView} from './composite-surface-area/spec.ts';
import {CompositeSurfaceAreaCore} from './composite-surface-area/view.tsx';
import {spec as surfaceStoryView} from './composite-surface-area-story/spec.ts';
import {CompositeSurfaceAreaStoryCore} from './composite-surface-area-story/view.tsx';
import {prismFormulaEvidence} from './fractional-prism-view-policy.ts';
import {spec as volumeView} from './volume-formula-execution/spec.ts';
import {VolumeFormulaExecutionCore} from './volume-formula-execution/view.tsx';
import {spec as volumeStoryView} from './volume-formula-story/spec.ts';
import {VolumeFormulaStoryCore} from './volume-formula-story/view.tsx';

const volumeTarget = '7.G.B.6-measure-prism-volume';
const surfaceTarget = '7.G.B.6-measure-exterior-surface-area';
const matches = [{view: volumeView, target: volumeTarget, story: false}, {view: volumeStoryView, target: volumeTarget, story: true},
    {view: surfaceView, target: surfaceTarget, story: false}, {view: surfaceStoryView, target: surfaceTarget, story: true}] as const;
const generator = new RightPrismMeasuresGenerator();

export function rightPrismMarkup(profile: 'triangle-volume' | 'trapezoid-volume' | 'trapezoid-surface', story: boolean, isSolutionView: boolean): string {
    setSeed('right-prism-render');
    const data = generator.generate({profile}).data;
    const payload = {seed: 1, targetLabels: [], problem: {type: 'measurement' as const, data, labels: []}, isSolutionView};
    if (profile === 'trapezoid-surface') return story
        ? renderToStaticMarkup(<CompositeSurfaceAreaStoryCore payload={{...payload, viewId: 'composite-surface-area-story'}} />)
        : renderToStaticMarkup(<CompositeSurfaceAreaCore payload={{...payload, viewId: 'composite-surface-area'}} />);
    return story
        ? renderToStaticMarkup(<VolumeFormulaStoryCore config={{}} payload={{...payload, viewId: 'volume-formula-story'}} />)
        : renderToStaticMarkup(<VolumeFormulaExecutionCore config={{}} payload={{...payload, viewId: 'volume-formula-execution'}} />);
}

describe('right prism label and view evidence', () => {
    it('matches exactly the four direct volume and two trapezoidal surface variants in the approved spec', () => {
        const targets = [...implementationTodos, ...activeTargets].filter(target =>
            [volumeTarget, surfaceTarget].includes(target.id.split('~')[0]!));
        expect(targets).toHaveLength(16);
        const successful: string[] = [];
        for (const {view, target: prefix, story} of matches) for (const target of targets) {
            const result = planCompatibility({
                identity: {targetId: target.id, generatorId: producer.generatorId, viewId: view.viewId},
                targetLabels: target.labels, generatorLabels: producer.generalLabels, viewLabels: view.generalLabels,
                viewRules: view.compatibility, fields: normalizeSchemaChoices(RightPrismMeasuresGeneratorSchema, target.labels, 'generator')
            });
            const base = target.labels.includes(Area.Trapezoid) || (prefix === volumeTarget && target.labels.includes(Area.Triangle));
            const shouldMatch = target.id.split('~')[0] === prefix && target.labels.includes(Ability.TextualReception) === story && base;
            expect(result.supported, target.id + ' ' + view.viewId).toBe(shouldMatch);
            if (!result.supported) continue;
            const {stub, labels} = generatePlannedDraw({generator, viewSchema: {}, plan: result.plan,
                sampleKey: target.id + '#right-prism-measures#' + view.viewId + '#train#question#inst:0', seed: 8, attempt: 1});
            expect(isRightPrismMeasuresProblem(stub?.data)).toBe(true);
            expect(labels).toEqual(finalizeAnnotationLabels(target.labels));
            successful.push(target.id);
        }
        expect(successful).toHaveLength(6);
        expect(new Set(successful).size).toBe(6);
    });

    it('preserves rectangular volume matching for the Grade 5 and Grade 6 target rows', () => {
        const targets = [...wholeNumberVolumeSource, ...fractionalVolumeSource].filter(target => target.labels.includes(Area.VolumeCalculation));
        let legacyMatches = 0;
        for (const target of targets) for (const [view, story] of [[volumeView, false], [volumeStoryView, true]] as const) {
            const base = {
                identity: {targetId: target.id, generatorId: rectangular.generatorId, viewId: view.viewId},
                targetLabels: target.labels, generatorLabels: rectangular.generalLabels, viewLabels: view.generalLabels,
                fields: normalizeSchemaChoices(VolumeRectangularPrismGeneratorSchema, target.labels, 'generator')
            };
            const original = [requireTargetLabels('old-equation', story ? [Area.Equation, Ability.TextualReception] : [Area.Equation]), prismFormulaEvidence];
            const before = planCompatibility({...base, viewRules: original});
            const after = planCompatibility({...base, viewRules: view.compatibility});
            if (before.supported) legacyMatches++;
            expect(after.supported, target.id + ' ' + view.viewId).toBe(before.supported);
            if (before.supported && after.supported) {
                expect(after.plan.domains).toEqual(before.plan.domains);
                expect(after.plan.groups).toEqual(before.plan.groups);
            }
        }
        expect(legacyMatches).toBeGreaterThan(0);
    });

    it.each(['triangle-volume', 'trapezoid-volume', 'trapezoid-surface'] as const)('shows exact givens and keeps completed %s work out of questions', profile => {
        for (const story of [false, true]) {
            const question = rightPrismMarkup(profile, story, false);
            const solution = rightPrismMarkup(profile, story, true);
            expect(question).toContain('right-prism-solid');
            expect(question).toContain('right-prism-measured-base');
            expect(question).not.toContain('right-prism-base-work');
            expect(question).not.toContain('right-prism-exact-answer');
            expect(question.includes('right-prism-story')).toBe(story);
            expect(question.includes('>Prism length</text>')).toBe(story);
            expect(solution).toContain('right-prism-base-work');
            expect(solution).toContain('right-prism-exact-answer');
            expect(solution).not.toContain('>Prism length</text>');
            if (profile === 'trapezoid-surface') {
                expect(solution).toMatch(/(?:cm|m)²<\/strong>/);
                expect(solution.match(/data-role="right-prism-end-face"/g)).toHaveLength(2);
                expect(solution.match(/data-role="right-prism-lateral-face"/g)).toHaveLength(4);
            } else {
                expect(solution).toMatch(/(?:cm|m)³<\/strong>/);
                expect(solution).not.toContain('right-prism-lateral-faces');
            }
        }
    });
});
