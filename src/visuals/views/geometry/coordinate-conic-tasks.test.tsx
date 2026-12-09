import {renderToStaticMarkup} from 'react-dom/server';
import {expect, it} from 'vitest';
import type {CoordinateConicRelationsProblem} from '../../../types/coordinate-conic-problems.ts';
import {completeCircle, coordinateCircle, coordinateFocalConic, coordinateParabola, isCoordinateConicRelations} from '../../../types/problem-guards/coordinate-conic.ts';
import {CircleEquationParameterRecovery, ConicEquationDerivation} from './coordinate-conic-tasks.tsx';

const center = {x:1,y:-2}, circle = coordinateCircle({x:-2,y:3},5), recovery = completeCircle(circle,-2);
const parabola = coordinateParabola(center,'vertical',-2);
const ellipse = coordinateFocalConic('ellipse',center,'horizontal',4,2);
const hyperbola = coordinateFocalConic('hyperbola',center,'vertical',2,4);
it.each([
    {d:circle,given:['C = (−2, 3)','radius is √5'],answer:['Pythagorean theorem','(x + 2)² + (y − 3)² = 5','Distance is nonnegative']},
    {d:parabola,given:['F = (1, −4)','directrix is y = 0','aria-label="Directrix"'],answer:['|y|','(x − 1)² = −8(y + 2)','Taking their nonnegative square roots']},
    {d:ellipse,given:['sum','F₋ = (−1, −2)','F₊ = (3, −2)'],answer:['D₋ + D₊ = 2a','(x − 1)²/16 + (y + 2)²/12 = 1','|u| ≤ a']},
    {d:hyperbola,given:['absolute difference','F₋ = (1, −6)','F₊ = (1, 2)'],answer:['t = |u|','(y + 2)²/4 − (x − 1)²/12 = 1','both branches u ≥ a and u ≤ −a']}
])('uses defining data and recovers the complete $d.kind locus', ({d,given,answer}) => {
    const data = {derivation:d,recovery};
    const question = renderToStaticMarkup(<ConicEquationDerivation data={data} answer={false}/>);
    for (const text of given) expect(question).toContain(text);
    expect(question).not.toContain('Worked answer');
    const solution = renderToStaticMarkup(<ConicEquationDerivation data={data} answer/>);
    for (const text of answer) expect(solution).toContain(text);
});
it('normalizes the sign and factor, completes both squares and recovers the positive radius', () => {
    const data = {derivation:circle,recovery};
    const question = renderToStaticMarkup(<CircleEquationParameterRecovery data={data} answer={false}/>);
    expect(question).toContain('−2x² − 2y² − 8x + 12y − 16 = 0');
    expect(question).not.toContain('(−2, 3)');
    const answer = renderToStaticMarkup(<CircleEquationParameterRecovery data={data} answer/>);
    for (const text of ['Divide by −2','−8 + 4 + 9 = 5','(−2, 3)','√5']) expect(answer).toContain(text);
});
it.each([{}, {derivation:ellipse,recovery:{...recovery,addX:0}}, {derivation:ellipse,recovery:{...recovery,leadingFactor:0}},
    {derivation:{...circle,radiusSquared:0},recovery}, {derivation:{...circle,center:{x:Number.MAX_SAFE_INTEGER,y:1}},recovery},
    {derivation:{...parabola,focalOffset:0},recovery}, {derivation:{...parabola,directrix:{coordinate:'y',value:-4}},recovery},
    {derivation:{...ellipse,foci:[ellipse.foci[1],ellipse.foci[1]]},recovery}, {derivation:{...hyperbola,c:1},recovery},
    {derivation:{...hyperbola,residual:ellipse.residual},recovery}])('rejects invalid conic or completion evidence', invalid => {
    expect(isCoordinateConicRelations(invalid)).toBe(false);
    expect(() => renderToStaticMarkup(<ConicEquationDerivation data={invalid as CoordinateConicRelationsProblem} answer/>)).toThrow();
});
