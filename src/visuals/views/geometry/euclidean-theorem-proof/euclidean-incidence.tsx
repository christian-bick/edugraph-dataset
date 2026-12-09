import type {EuclideanDeduction, EuclideanTheoremKind, EuclideanTheoremRelationsProblem} from '../../../../types/euclidean-theorem-relations.ts';
import {isEuclideanTheoremRelations} from '../../../../types/problem-guards/euclidean-theorem-relations.ts';
import {ViewValidationError} from '../../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../../quantitative-display.tsx';
import {ProofDiagram} from '../euclidean-proof-diagram.tsx';

const problems: Record<EuclideanTheoremKind, {title: string; given: string; claim: string}> = {
    'vertical-angles': {title: 'Vertical angles', given: 'Two distinct lines meet at O. A, O, B lie in this order on one line and C, O, D on the other.',
        claim: 'Prove that ∠AOC and ∠BOD have equal measures for any such intersection.'},
    'bisector-locus': {title: 'The perpendicular-bisector locus', given: 'A and B are distinct. M is the midpoint of AB, and ℓ is the line through M perpendicular to AB.',
        claim: 'Prove that a point P lies on ℓ if and only if PA = PB. Include the case P = M.'},
    'isosceles-base-angles': {title: 'Base angles in an isosceles triangle', given: 'ABC is an arbitrary nondegenerate triangle with AB = AC.',
        claim: 'Prove that its base angles ∠ABC and ∠BCA are congruent.'},
    'triangle-midsegment': {title: 'The segment joining two midpoints', given: 'In an arbitrary nondegenerate triangle ABC, D is the midpoint of AB and E is the midpoint of AC.',
        claim: 'Prove both that DE is parallel to BC and that DE is half as long as BC.'},
    'median-concurrency': {title: 'The three medians of a triangle', given: 'In an arbitrary nondegenerate triangle ABC, D, E and F are the midpoints of BC, CA and AB, respectively.',
        claim: 'Construct a common point of AD and BE. Prove that the median CF also passes through it.'},
    'opposite-sides': {title: 'Opposite sides of a parallelogram', given: 'ABCD is an arbitrary nondegenerate parallelogram with the vertices in boundary order.',
        claim: 'Use a diagonal to prove that AB = CD and BC = DA. Identify the corresponding sides.'},
    'opposite-angles': {title: 'Opposite angles of a parallelogram', given: 'ABCD is an arbitrary nondegenerate parallelogram with the vertices in boundary order.',
        claim: 'Prove that ∠DAB = ∠BCD and ∠ABC = ∠CDA. Explain how the parallel sides imply both equalities.'},
    'diagonal-bisection': {title: 'The diagonals of a parallelogram', given: 'In an arbitrary nondegenerate parallelogram ABCD, diagonals AC and BD intersect at O.',
        claim: 'Use congruent triangles to prove that O is the midpoint of both diagonals.'},
    'rectangle-diagonals': {title: 'When do equal diagonals characterize a rectangle?', given: 'ABCD is an arbitrary nondegenerate parallelogram with diagonals AC and BD.',
        claim: 'Prove that ABCD is a rectangle if and only if AC = BD. Justify both implications within the family of parallelograms.'}
};

const deductions: Record<EuclideanDeduction, string> = {
    'common-supplement': 'The adjacent angle ∠COB completes a straight angle with ∠AOC because OA and OB are opposite rays. It also completes a straight angle with ∠BOD because OC and OD are opposite rays.',
    'subtract-common-angle': 'Both m∠AOC + m∠COB and m∠BOD + m∠COB equal 180°. Subtracting m∠COB from each gives m∠AOC = m∠BOD.',
    'midpoint-case': 'If P = M, then P lies on ℓ by definition and PA = PB because M is the midpoint. This establishes both statements without forming triangles.',
    'bisector-sas': 'Suppose P ≠ M lies on ℓ. In triangles AMP and BMP, AM = BM, MP is common, and the included angles at M are right angles. SAS gives congruence, so PA = PB.',
    'collinear-exception': 'Conversely, let P ≠ M satisfy PA = PB. On the segment AB, only its midpoint has equal distances to its endpoints. On either exterior ray, the farther endpoint is AB farther away than the nearer one. Thus P is off line AB.',
    'equidistance-sss': 'The two nondegenerate triangles AMP and BMP have AM = BM, MP shared and PA = PB. By SSS they are congruent. Their corresponding angles ∠AMP and ∠BMP are equal.',
    'equal-linear-pair': 'Those angles are adjacent and supplementary since MA and MB are opposite rays. Each is 90°, so line MP is the perpendicular through M and P lies on ℓ.',
    'median-sss': 'Let M be the midpoint of BC and draw AM. In triangles ABM and ACM, AB = AC by hypothesis, BM = CM by the midpoint definition, and AM is common. SSS gives △ABM ≅ △ACM.',
    'corresponding-base-angles': 'At B and C the corresponding angles ∠ABM and ∠ACM are congruent. Since M lies between B and C, these angles are the base angles ∠ABC and ∠BCA.',
    'half-side-ratios': 'The midpoint conditions give AD/AB = AE/AC = 1/2.',
    'included-angle-similarity': 'Rays AD and AB coincide, as do AE and AC. The included angle at A is shared, so the two side ratios and this angle give △ADE ∼ △ABC by SAS similarity.',
    'corresponding-angle-parallelism': 'Similarity gives ∠ADE = ∠ABC. With AB as transversal, the converse of the corresponding-angles theorem gives DE ∥ BC.',
    'corresponding-half-length': 'The corresponding sides of these triangles give DE/BC = AD/AB = 1/2, hence DE = BC/2.',
    'centroid-candidate': 'Choose any coordinate axes and let a, b and c denote the coordinate pairs of the vertices. Construct G with coordinate pair g = (a + b + c)/3, averaging the two coordinates separately.',
    'three-median-identities': 'The three midpoints have coordinate pairs d = (b + c)/2, e = (c + a)/2 and f = (a + b)/2. Substitution gives g − a = (2/3)(d − a) and g − b = (2/3)(e − b). Thus G lies two thirds of the way along both AD and BE.',
    'common-two-thirds': 'The same substitution gives g − c = (2/3)(f − c), placing G on CF as well. This one point divides every median in a 2:1 ratio measured from its vertex. The calculation applies to every nondegenerate triangle.',
    'alternate-angle-pairs': 'Draw AC. The parallels AB ∥ CD give ∠BAC = ∠DCA. The parallels BC ∥ AD give ∠BCA = ∠DAC. Each equality uses alternate interior angles on transversal AC.',
    'shared-diagonal-asa': 'The included side AC is common to both triangles. With the two angle equalities, ASA gives △ABC ≅ △CDA.',
    'both-side-pairs': 'The correspondence A ↔ C, B ↔ D, C ↔ A pairs AB with CD and BC with DA. Corresponding sides are congruent, so AB = CD and BC = DA.',
    'adjacent-supplements': 'Write A, B, C and D for the interior angle measures at those vertices. Since AD ∥ BC, transversal AB gives A + B = 180° and transversal CD gives C + D = 180°. Since AB ∥ CD, transversal BC gives B + C = 180°.',
    'opposite-angle-equalities': 'Subtract B from the equal sums A + B and B + C to get A = C. Subtract C from the equal sums B + C and C + D to get B = D. Both opposite-angle pairs are congruent.',
    'diagonal-intersection-angles': 'Since AB ∥ CD, transversal AC gives ∠BAO = ∠DCO and transversal BD gives ∠ABO = ∠CDO by alternate interior angles.',
    'opposite-side-asa': 'The included sides AB and CD are congruent by the opposite-sides theorem for parallelograms. With the two angle pairs, ASA gives △AOB ≅ △COD.',
    'both-midpoints': 'Corresponding parts give AO = CO and BO = DO. The intersection O lies on segments AC and BD, so these two equalities make O the midpoint of each diagonal.',
    'rectangle-sas': 'Suppose the parallelogram is a rectangle. Its opposite sides AD and BC are congruent, AB is common, and ∠DAB and ∠CBA are both right angles. Thus △DAB ≅ △CBA by SAS.',
    'diagonal-correspondence': 'The corresponding opposite sides in those triangles are DB and CA, so the diagonals have equal lengths.',
    'parallelogram-sss': 'Conversely, suppose AC = BD. Opposite sides AD and BC are equal in the parallelogram, and AB is common. The equal diagonals provide the third side pair, so △DAB ≅ △CBA by SSS. Hence ∠DAB = ∠CBA.',
    'supplementary-right-angles': 'Since AD ∥ BC, these adjacent interior angles are supplementary. Equal supplementary angles are both 90°. The opposite angles in a parallelogram are congruent to them, so all four angles are right and ABCD is a rectangle.'
};

function TheoremDiagram({data, answer}: {data: EuclideanTheoremRelationsProblem; answer: boolean}) {
    const {points, claim} = data;
    if (claim === 'vertical-angles') return <ProofDiagram points={points} outline={['A', 'B']} secondaryOutline={['C', 'D']} label="Two lines crossing at O"/>;
    if (claim === 'bisector-locus') return <ProofDiagram points={points} outline={['A', 'B']} secondaryOutline={['P', 'Q']}
        auxiliary={answer ? [['P', 'A'], ['P', 'B']] : []} label="A representative P on the perpendicular through midpoint M"/>;
    if (claim === 'isosceles-base-angles') return <ProofDiagram points={answer ? points : {A: points.A!, B: points.B!, C: points.C!}}
        outline={['A', 'B', 'C']} auxiliary={answer ? [['A', 'M']] : []} label="Isosceles triangle with apex A"/>;
    if (claim === 'triangle-midsegment') return <ProofDiagram points={points} outline={['A', 'B', 'C']} auxiliary={[['D', 'E']]}
        label="D and E are midpoints of sides AB and AC"/>;
    if (claim === 'median-concurrency') {
        const {A, B, C, D, E, F} = points;
        return <ProofDiagram points={answer ? points : {A: A!, B: B!, C: C!, D: D!, E: E!, F: F!}}
            outline={['A', 'B', 'C']} labelOffsets={{G: [10, -9]}}
            auxiliary={[['A', 'D'], ['B', 'E'], ['C', 'F']]} label="Triangle ABC with each vertex joined to the midpoint of its opposite side"/>;
    }
    return <ProofDiagram points={points} outline={['A', 'B', 'C', 'D']} labelOffsets={claim === 'diagonal-bisection' ? {O: [0, -11]} : undefined}
        auxiliary={claim === 'rectangle-diagonals' || claim === 'diagonal-bisection' ? [['A', 'C'], ['B', 'D']] : answer && claim === 'opposite-sides' ? [['A', 'C']] : []}
        label="Parallelogram ABCD"/>;
}
export function EuclideanIncidenceProof({data, answer}: {data: EuclideanTheoremRelationsProblem; answer: boolean}) {
    if (!isEuclideanTheoremRelations(data)) throw new ViewValidationError('euclidean-theorem-proof', 'Check the diagram, premises and justified proof branches.');
    const task = problems[data.claim];
    return <ExerciseCard title={task.title}><p>{task.given}</p><TheoremDiagram data={data} answer={answer}/><p>{task.claim}</p>
        <p>Write a direct proof valid for every figure satisfying the hypotheses. Give a reason for each inference.</p>
        {answer && <WorkedAnswer>{data.derivations.map(branch => <div key={branch.steps[0]} className="space-y-1">
            {branch.steps.map(step => <p key={step}>{deductions[step]}</p>)}</div>)}</WorkedAnswer>}
    </ExerciseCard>;
}
