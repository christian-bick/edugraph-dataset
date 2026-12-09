import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {ArcSectorMeasuresProblem} from '../../../types/arc-sector-problems.ts';
import {arcSectorEvidence, isArcSectorMeasures} from '../../../types/problem-guards/arc-sector.ts';
import {ArcSimilarityExplanation, RadianDefinition, SectorAreaDerivation} from './arc-sector-tasks.tsx';

const q = (numerator: number, denominator = 1) => ({numerator,denominator});
const data = arcSectorEvidence(q(3),q(6),{coefficient:q(3,2),piPower:1},'cm');
const one = arcSectorEvidence(q(4),q(2),{coefficient:q(1),piPower:0},'m');
it('keeps radian units and the unknown arc length out of the similarity question', () => {
    const question = renderToStaticMarkup(<ArcSimilarityExplanation data={data} answer={false}/>);
    expect(question).toContain('9π/2');
    expect(question).not.toContain('9π cm');
    expect(question).not.toContain('radian');
    const answer = renderToStaticMarkup(<ArcSimilarityExplanation data={data} answer/>);
    for (const text of ['9π cm','9π/2','every chord','s′/r′ = (ks)/(kr) = s/r','data-role="image-arc"']) expect(answer).toContain(text);
});
it.each([data,one])('derives the common quotient and interprets an arc equal to the radius', sample => {
    const question = renderToStaticMarkup(<RadianDefinition data={sample} answer={false}/>);
    expect(question).not.toContain('θ = s/r');
    const answer = renderToStaticMarkup(<RadianDefinition data={sample} answer/>);
    for (const text of ['θ = s/r','length units cancel','equals the radius','one radian']) expect(answer).toContain(text);
    expect(answer).toContain(sample === one ? '1 radian' : '3π/2 radians');
    expect(answer).not.toContain('1 radians');
});
it.each([{sample:data,fraction:'3/4',area:'27π/4 cm²'},{sample:one,fraction:'1/(2π)',area:'8 m²'}])(
    'derives the general sector formula and gives the exact $area', ({sample,fraction,area}) => {
        const question = renderToStaticMarkup(<SectorAreaDerivation data={sample} answer={false}/>);
        expect(question).toContain('data-role="sector-interior"');
        expect(question.match(/data-role="bounding-radius"/g)).toHaveLength(2);
        expect(question).toContain('data-role="intercepted-arc"');
        expect(question).not.toContain('r²θ/2');
        const answer = renderToStaticMarkup(<SectorAreaDerivation data={sample} answer/>);
        for (const text of ['equal-area sectors','A = (θ/(2π))πr² = r²θ/2',fraction,area]) expect(answer).toContain(text);
    });
it.each([{}, {...data,radius:q(0)}, {...data,imageRadius:q(3)}, {...one,imageArcLength:{coefficient:q(4),piPower:0}},
    {...data,sectorArea:data.arcLength}, {...data,radians:{coefficient:q(2),piPower:1}}, {...one,radians:{coefficient:q(7),piPower:0}},
    {...one,radius:q(Number.MAX_SAFE_INTEGER)}, {...one,fractionOfTurn:{coefficient:q(1,2),piPower:0}}])('rejects inconsistent exact circle evidence', invalid => {
    expect(isArcSectorMeasures(invalid)).toBe(false);
    expect(() => renderToStaticMarkup(<SectorAreaDerivation data={invalid as ArcSectorMeasuresProblem} answer/>)).toThrow();
});
