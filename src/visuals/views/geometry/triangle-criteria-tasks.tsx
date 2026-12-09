import type {TriangleCriteriaProblem} from '../../../types/problems.ts';
import {validateProblemData} from '../../helpers/validation.ts';
import {ExerciseCard, WorkedAnswer} from '../quantitative-display.tsx';
import {ProofDiagram} from './euclidean-proof-diagram.tsx';

const names: Record<TriangleCriteriaProblem['criterion'], string> = {
    'sss-congruence': 'SSS congruence',
    'sas-congruence': 'SAS congruence',
    'asa-congruence': 'ASA congruence',
    'aa-similarity': 'AA similarity',
    'sas-similarity': 'SAS similarity',
    'sss-similarity': 'SSS similarity'
};
function premises(d: TriangleCriteriaProblem) {
    switch (d.criterion) {
        case 'sss-congruence':
            return 'OA = OC, OB = OD, and AB = CD.';
        case 'sas-congruence':
            return 'OA = OC and OB = OD.';
        case 'asa-congruence':
            return '∠ABO = ∠CDO and OB = OD.';
        case 'aa-similarity':
            return '∠ABO = ∠CDO.';
        case 'sas-similarity':
            return `OC/OA = OD/OB = ${d.scale}.`;
        case 'sss-similarity':
            return `OC/OA = OD/OB = CD/AB = ${d.scale}.`;
    }
}
function deduction(d: TriangleCriteriaProblem) {
    switch (d.criterion) {
        case 'sss-congruence':
            return 'The three given pairs of corresponding sides are equal.';
        case 'sas-congruence':
            return 'Vertical angles ∠AOB and ∠COD are equal. They lie between the two pairs of equal sides.';
        case 'asa-congruence':
            return 'Vertical angles ∠AOB and ∠COD are equal. The given angles at B and D are equal, and the included sides OB and OD are equal.';
        case 'aa-similarity':
            return 'Vertical angles ∠AOB and ∠COD are equal. The given equality at B and D supplies a second equal angle pair.';
        case 'sas-similarity':
            return `Both pairs of sides about O have image-to-original ratio ${d.scale}. Their included angles ∠AOB and ∠COD are vertical and equal.`;
        case 'sss-similarity':
            return `All three corresponding side pairs have the same positive ratio ${d.scale}.`;
    }
}
export function TriangleCriteriaTask({
    data,
    proof,
    answer
}: {
    data: TriangleCriteriaProblem;
    proof: boolean;
    answer: boolean;
}) {
    validateProblemData(proof ? 'triangle-criterion-proof' : 'triangle-criterion-solve', data, [
        'criterion',
        'points',
        'sideAB',
        'sideCD',
        'givenAngleA',
        'exteriorAngleC',
        'scale'
    ]);
    const exterior = !proof && data.criterion.startsWith('sss'),
        congruent = data.criterion.endsWith('congruence');
    const {A, B, C, D, O, X} = data.points;
    return (
        <ExerciseCard title={proof ? 'Prove a relationship in the figure' : 'Find the missing measure'}>
            <p>Lines AC and BD cross at O. A, O and C occur in that order, as do B, O and D. {premises(data)}</p>
            <ProofDiagram
                points={exterior ? {A, B, C, D, O, X} : {A, B, C, D, O}}
                outline={['A', 'B', 'O']}
                secondaryOutline={['C', 'D', 'O']}
                auxiliary={exterior ? [['C', 'X']] : []}
                label="Triangles AOB and COD on two intersecting lines"
            />
            {proof ? (
                <p>
                    For every figure satisfying these givens, prove AB ∥ CD. Identify a sufficient triangle criterion and
                    write a direct argument in words from its hypotheses to parallelism.
                </p>
            ) : exterior ? (
                <p>
                    Extend OC beyond C to X. Given ∠OAB = {data.givenAngleA}°, find ∠XCD. Name a sufficient triangle
                    criterion and show your calculation.
                </p>
            ) : (
                <p>
                    Given AB = {data.sideAB} units{data.criterion === 'aa-similarity' ? ` and OC/OA = ${data.scale}` : ''},
                    find CD. Name a sufficient triangle criterion and show how it determines your calculation.
                </p>
            )}
            {answer && (
                <WorkedAnswer>
                    <p>
                        {deduction(data)} By {names[data.criterion]}, △AOB and △COD are {congruent ? 'congruent' : 'similar'}{' '}
                        in that order.
                    </p>
                    {proof ? (
                        <p>
                            Correspondence gives ∠OAB = ∠OCD. These are alternate interior angles formed by transversal AC
                            with AB and CD. Their equality implies AB ∥ CD.
                        </p>
                    ) : exterior ? (
                        <p>
                            Correspondence gives ∠OCD = ∠OAB = {data.givenAngleA}°. Rays CO and CX are opposite, so ∠XCD =
                            180° − {data.givenAngleA}° = {data.exteriorAngleC}°.
                        </p>
                    ) : (
                        <p>
                            {congruent
                                ? 'Corresponding sides of congruent triangles are equal.'
                                : 'Corresponding sides have the same ratio, so CD/AB = OC/OA.'}{' '}
                            CD = {data.scale} × {data.sideAB} = {data.sideCD} units.
                        </p>
                    )}
                </WorkedAnswer>
            )}
        </ExerciseCard>
    );
}
