import {createRoot} from 'react-dom/client';
import type {ViewRenderPayload} from '../../../../types/ml-engine.ts';
import {isConstrainedTriangleClassificationProblem} from '../../../../types/problem-guards/constrained-triangle-classification.ts';
import type {TriangleDeterminationCase} from '../../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../../helpers/validation.ts';
import {withConfig} from '../../withConfig.tsx';
import {adjacentAngleCorners, equilateralCorners, includedAngleCorners, OpenSideChain, rightLegCorners, SsaDiagram, TriangleWitness} from '../triangle-determination-diagrams.tsx';
import {TriangleDeterminationClassificationViewSchema} from './spec.ts';
import '../../../../tailwind.css';

const VIEW_ID = 'triangle-determination-classification';
const sides = ['AB', 'AC', 'BC'] as const;
const vertices = ['A', 'B', 'C'] as const;
const side = (name: typeof sides[number], length: number) => `${name} = ${length} units`;
const angle = (name: typeof vertices[number], degrees: number) => `∠${name} = ${degrees}°`;
const conclusions = {
    0: 'No triangle',
    1: 'One triangle up to congruence',
    2: 'Two noncongruent triangles',
    many: 'Infinitely many noncongruent triangles'
};

function givenMeasures(row: TriangleDeterminationCase): readonly string[] {
    switch (row.kind) {
        case 'sss': return row.sides.map((length, index) => side(sides[index]!, length));
        case 'aaa': return row.angles.map((degrees, index) => angle(vertices[index]!, degrees));
        case 'sas': return [side('AB', row.ab), side('AC', row.ac), angle('A', row.angleA)];
        case 'asa': return [angle('B', row.angleB), side('BC', row.bc), angle('C', row.angleC)];
        case 'aas': return [angle('B', row.angleB), angle('C', row.angleC), side('AB', row.ab)];
        case 'ssa': return [angle('A', row.angleA), side('AC', row.ac), side('BC', row.bc)];
    }
}

function SssWork({row}: {row: Extract<TriangleDeterminationCase, {kind: 'sss'}>}) {
    const longest = row.sides[row.longestSideIndex];
    const otherSides = row.sides.filter((_, index) => index !== row.longestSideIndex);
    const relation = row.shorterSideSum < longest ? '<' : row.shorterSideSum === longest ? '=' : '>';
    return <>
        <p data-role="side-closure-check">{otherSides.join(' + ')} = {row.shorterSideSum}. Compare with the longest side {sides[row.longestSideIndex]}:
            {' '}{row.shorterSideSum} {relation} {longest}.
            {row.solutionCount === 1 ? ' The shorter sides can meet to enclose a triangle.'
                : row.shorterSideSum === longest ? ' The sides can meet only on a straight line.'
                    : ' The two shorter sides fall short of the longest side.'}</p>
        {row.solutionCount === 0 ? <OpenSideChain row={row} /> : <>
            <p>Every triangle with these three corresponding side lengths is congruent by the side–side–side rule.</p>
            <TriangleWitness corners={rightLegCorners(row.sides[0], row.sides[1])} sides={[String(row.sides[0]), String(row.sides[1]), String(row.sides[2])]} />
        </>}
    </>;
}

function AaaWork({row}: {row: Extract<TriangleDeterminationCase, {kind: 'aaa'}>}) {
    const angleCheck = `${row.angles.map(value => `${value}°`).join(' + ')} = ${row.angleSum}°.`;
    if (row.equilateralSides === null) return <p data-role="triangle-angle-sum">{angleCheck} A triangle’s interior angles must add to 180°.</p>;
    const [first, second] = row.equilateralSides;
    const sharedScale = 95 / (Math.max(first, second) * Math.sqrt(3) / 2);
    return <>
        <p data-role="triangle-angle-sum">{angleCheck} Side lengths can grow or shrink while all three angles stay 60°.</p>
        <div className="flex flex-wrap gap-3" data-role="noncongruent-witnesses">
            {[first, second].map(length => <TriangleWitness key={length} corners={equilateralCorners(length)} scaleLimit={sharedScale}
                sides={[String(length)]} angles={[60]} />)}
        </div>
        <p>These two triangles have different side lengths, so they are not congruent.</p>
    </>;
}

function SsaWork({row}: {row: Extract<TriangleDeterminationCase, {kind: 'ssa'}>}) {
    const explanation = row.solutionCount === 0 ? 'The radius is shorter than that distance, so the circle misses the ray.'
        : row.intersections[0] === 'tangent' ? 'The radius equals that distance, so the circle meets the ray once.'
            : row.solutionCount === 2 ? 'The circle crosses the ray twice, giving two different lengths for AB.'
                : row.excludedPoint === 'origin' ? 'One intersection is at A itself and would give AB = 0. Only the other intersection gives a triangle.'
                    : 'One intersection is behind A, outside the ray. Only the forward intersection gives a triangle.';
    return <>
        <p>Place C using AC and the angle at A. B must lie on the ray from A and on the circle centered at C with radius {row.bc}.</p>
        <SsaDiagram row={row} />
        <p>The distance from C to the ray is {row.altitude} units. {explanation}</p>
    </>;
}

function DeterminationWork({row}: {row: TriangleDeterminationCase}) {
    switch (row.kind) {
        case 'sss': return <SssWork row={row} />;
        case 'aaa': return <AaaWork row={row} />;
        case 'ssa': return <SsaWork row={row} />;
        case 'sas': return <>
            <p>∠A is between AB and AC. Two sides with the same included angle determine one triangle up to congruence by the side–angle–side rule.</p>
            <TriangleWitness corners={includedAngleCorners(row.ab, row.ac, row.angleA)} sides={[String(row.ab), String(row.ac)]} angles={[row.angleA]} />
        </>;
        case 'asa': {
            const [b, c, a] = adjacentAngleCorners(row.bc, row.angleB, row.angleC);
            return <>
                <p>BC is the side between ∠B and ∠C. Two angles and that included side determine one triangle up to congruence by the angle–side–angle rule.</p>
                <TriangleWitness corners={[a, b, c]} sides={[undefined, undefined, String(row.bc)]} angles={[undefined, row.angleB, row.angleC]} />
            </>;
        }
        case 'aas': return <>
            <p data-role="derived-angle">∠A = 180° − {row.angleB}° − {row.angleC}° = {row.angleA}°.</p>
            <p>AB is between ∠A and ∠B. Once ∠A is known, the angle–side–angle rule determines one triangle up to congruence.</p>
            <TriangleWitness corners={adjacentAngleCorners(row.ab, row.angleA, row.angleB)} sides={[String(row.ab)]} angles={[row.angleA, row.angleB, row.angleC]} />
        </>;
    }
}

export function TriangleDeterminationClassificationCore({payload}: {payload: ViewRenderPayload<typeof VIEW_ID>}) {
    const data = payload.problem.data;
    validateProblemData(VIEW_ID, data, ['kind', 'profile', 'criterion', 'cases']);
    if (!isConstrainedTriangleClassificationProblem(data)) {
        throw new ViewValidationError(VIEW_ID, 'Expected exactly checked side or angle measurements and their admissible triangle solutions.');
    }
    return <main className="w-[720px] max-w-[96vw] space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 text-lg text-slate-900">
        <h1 className="text-2xl font-semibold">How many triangles fit?</h1>
        <p>Count triangles that differ only by a move, turn, or flip as one. Explain your classification for each set of measurements.</p>
        {data.cases.map((row, index) => <section key={index} className="space-y-2 rounded-xl border border-slate-200 bg-white p-3" data-role="triangle-given-set">
            {data.cases.length > 1 && <h2 className="text-base font-semibold">Set {index + 1}</h2>}
            <ul className="flex flex-wrap gap-2" aria-label="Given measurements">
                {givenMeasures(row).map(given => <li key={given} className="rounded-md bg-slate-100 px-2 py-1 font-mono">{given}</li>)}
            </ul>
            {payload.isSolutionView && <div className="space-y-2 border-t border-slate-200 pt-2" data-role="triangle-classification-work">
                <h3 className="font-semibold text-emerald-900" data-role="triangle-solution-count">{conclusions[row.solutionCount]}</h3>
                <DeterminationWork row={row} />
            </div>}
        </section>)}
    </main>;
}

export const TriangleDeterminationClassification = withConfig(TriangleDeterminationClassificationViewSchema, TriangleDeterminationClassificationCore);

let root: ReturnType<typeof createRoot> | null = null;
if (typeof window !== 'undefined') {
    window.renderView = (payload: ViewRenderPayload<typeof VIEW_ID>) => {
        const container = document.getElementById('view');
        if (!container) return;
        if (!root) root = createRoot(container);
        root.render(<TriangleDeterminationClassification payload={payload} />);
    };
}
