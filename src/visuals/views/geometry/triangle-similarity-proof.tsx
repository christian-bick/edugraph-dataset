import type {TriangleSimilarityProof} from '../../../types/triangle-similarity-proofs.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {ProofDiagram} from './euclidean-proof-diagram.tsx';

const statements = {
    'aa-transformation': {title: 'Establish the AA similarity criterion',
        given: 'In arbitrary nondegenerate triangles ABC and DEF, ∠BAC = ∠EDF and ∠ABC = ∠DEF.',
        claim: 'a similarity transformation sends A, B and C to D, E and F, respectively. Explain why the two third vertices must coincide after alignment.'},
    'parallel-section': {title: 'Prove proportional division of two sides',
        given: 'D is strictly between A and B, and E is strictly between A and C in an arbitrary triangle ABC. The segment DE is parallel to BC.',
        claim: 'AD/DB = AE/EC.'},
    'proportional-section': {title: 'Prove the converse of proportional division',
        given: 'D is strictly between A and B, and E is strictly between A and C in an arbitrary triangle ABC. Their divisions satisfy AD/DB = AE/EC.',
        claim: 'DE is parallel to BC.'},
    'hypotenuse-altitude': {title: 'Prove the Pythagorean theorem by similarity',
        given: 'ABC is an arbitrary right triangle with right angle C and hypotenuse AB.',
        claim: 'AC² + BC² = AB² using the altitude to the hypotenuse and triangle similarity.'}
};
const reasons: Record<TriangleSimilarityProof['derivations'][number]['steps'][number]['by'], string> = {
    'dilation-ratio': 'Dilate ABC about A by k = DE/AB. This factor is positive. The image of AB has length DE, and dilation preserves both marked angles.',
    'rigid-motion-and-reflection': 'Translate the image of A onto D and rotate the image of ray AB onto ray DE. The base lengths agree, so the image of B is E. If the third vertices lie on opposite sides, reflect across DE. This fixes D and E and places the image C′ on the same side as F.',
    'unique-ray-intersection': 'On this side of DE, the equality of the angles at D determines just one ray from D, so DC′ and DF are the same ray. The equality at E similarly gives EC′ and EF as the same ray. The two rays are noncollinear because the triangle is nondegenerate. They intersect in just one point, hence C′ = F.',
    'composition': 'The dilation followed by rigid motions carries all three vertices to their corresponding vertices, so it is the required similarity.',
    'parallel-angles-aa': 'Since DE ∥ BC, transversal AB gives ∠ADE = ∠ABC and transversal AC gives ∠AED = ∠ACB. Thus △ADE ∼ △ABC by AA.',
    'corresponding-sides': 'The corresponding sides of these similar triangles give AD/AB = AE/AC. All lengths are positive, so taking reciprocals gives AB/AD = AC/AE.',
    'segment-addition': 'Because AB = AD + DB and AC = AE + EC, subtracting 1 gives DB/AD = EC/AE. Taking reciprocals yields AD/DB = AE/EC.',
    'add-one-and-invert': 'All lengths are positive. Take reciprocals of AD/DB = AE/EC and add 1: (AD + DB)/AD = (AE + EC)/AE. Segment addition gives AB/AD = AC/AE, hence AD/AB = AE/AC.',
    'side-ratios-included-angle-sas': 'The two pairs of sides around A are proportional. The included angle ∠DAE is ∠BAC because D and E lie on rays AB and AC. Thus △ADE ∼ △ABC by SAS similarity.',
    'corresponding-angles-converse': 'Similarity gives ∠ADE = ∠ABC. These are corresponding angles of lines DE and BC with transversal AB. By the converse of the corresponding-angles theorem, DE ∥ BC.',
    'altitude-to-hypotenuse': 'Drop CD perpendicular to hypotenuse AB. Since the angles A and B are acute, its foot D lies between A and B.',
    'right-and-shared-angles': '△ACD ∼ △ABC by AA: they share angle A, and ∠ADC and ∠ACB are right. Also △CBD ∼ △ABC: they share angle B, and ∠CDB and ∠ACB are right.',
    'corresponding-side-products': 'From △ACD ∼ △ABC, AD/AC = AC/AB, giving AC² = AD · AB. From △CBD ∼ △ABC, BD/BC = BC/AB, giving BC² = BD · AB.',
    'hypotenuse-segment-addition': 'Add the two equations. AC² + BC² = (AD + BD) · AB = AB · AB = AB², since AD + BD = AB.'
};

function SimilarityDiagram({figure}: Pick<TriangleSimilarityProof, 'figure'>) {
    if (figure.kind === 'aa') {
        const [[a, b, c], [d, e, f]] = figure.triangles;
        const maxExtent = Math.max(...figure.triangles.flatMap(triangle => ([0, 1] as const).map(axis => {
            const values = triangle.map(p => p[axis]); return Math.max(...values) - Math.min(...values);
        })));
        return <div className="flex flex-wrap gap-2"><ProofDiagram points={{A: a, B: b, C: c}} outline={['A', 'B', 'C']} units={86 / maxExtent} label="Triangle ABC"/>
            <ProofDiagram points={{D: d, E: e, F: f}} outline={['D', 'E', 'F']} units={86 / maxExtent} label="Triangle DEF"/></div>;
    }
    const [A, B, C] = figure.triangle;
    return figure.kind === 'section' ? <ProofDiagram points={{A, B, C, D: figure.d, E: figure.e}} outline={['A', 'B', 'C']}
        auxiliary={[['D', 'E']]} label="Triangle ABC with D on AB and E on AC"/>
        : <ProofDiagram points={{A, B, C, D: figure.foot}} outline={['A', 'B', 'C']} auxiliary={[['C', 'D']]} label="Right triangle ABC with altitude CD to AB"/>;
}

export function SimilarityExercise({proof, solution, direct = true}: {proof: TriangleSimilarityProof; solution: boolean; direct?: boolean}) {
    const {title, given, claim} = statements[proof.profile];
    return <ExerciseCard title={direct ? title : 'Explain the geometric relationship'}>
        <p>{given}</p><SimilarityDiagram figure={proof.figure}/>
        <p>{direct ? 'Write a direct proof that' : 'Explain why'} {claim} {direct && 'Give a reason for each inference.'}</p>
        {solution && <WorkedAnswer><ol className="ml-5 list-decimal space-y-1">{proof.derivations[0]!.steps.map(step =>
            <li key={step.result}>{reasons[step.by]}</li>)}</ol></WorkedAnswer>}
    </ExerciseCard>;
}
