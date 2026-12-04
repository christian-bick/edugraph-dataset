import * as evidence from '../../types/problem-guards/algebra-affine.ts';
import {withAlgebraValidation} from './algebra-validation.ts';

export const affineScalar = withAlgebraValidation('algebra-expression-equivalence', evidence.affineScalar);
export const equalAffineScalars = withAlgebraValidation('algebra-expression-equivalence', evidence.equalAffineScalars);
export const compareAffineScalars = withAlgebraValidation('algebra-expression-equivalence', evidence.compareAffineScalars);
export const addAffineScalars = withAlgebraValidation('algebra-expression-equivalence', evidence.addAffineScalars);
export const subtractAffineScalars = withAlgebraValidation('algebra-expression-equivalence', evidence.subtractAffineScalars);
export const multiplyAffineScalars = withAlgebraValidation('algebra-expression-equivalence', evidence.multiplyAffineScalars);
export const divideAffineScalars = withAlgebraValidation('algebra-expression-equivalence', evidence.divideAffineScalars);
export const negateAffineScalar = withAlgebraValidation('algebra-expression-equivalence', evidence.negateAffineScalar);
export const affineCoefficientArithmetic = withAlgebraValidation('algebra-expression-equivalence', evidence.affineCoefficientArithmetic);
export const equalAffineNormalForms = withAlgebraValidation('algebra-expression-equivalence', evidence.equalAffineNormalForms);
export const normalizeAffineExpression = withAlgebraValidation('algebra-expression-equivalence', evidence.normalizeAffineExpression);
