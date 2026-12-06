import {random} from '../../lib/random.ts';
import type {CircleMeasureRelationProblem} from '../../types/problems.ts';
import {multiplyAffineScalars} from '../algebra/algebra-affine-helpers.ts';
import {makeSignedRational} from '../number/signed-rational-helpers.ts';

const sites = ['garden', 'fountain', 'courtyard'] as const;

export function drawCircleMeasure<Profile extends CircleMeasureRelationProblem['profile']>(profile: Profile):
    Omit<CircleMeasureRelationProblem, 'profile'> & {profile: Profile} {
    const radius = makeSignedRational(4 + Math.floor(random() * 17), 2);
    const diameter = multiplyAffineScalars(radius, makeSignedRational(2, 1));
    return {
        kind: 'circle-measure-relations', profile,
        site: sites[Math.floor(random() * sites.length)]!,
        dimension: random() < 0.5 ? 'radius' : 'diameter', radius, diameter,
        areaPiCoefficient: multiplyAffineScalars(radius, radius), circumferencePiCoefficient: diameter
    };
}
