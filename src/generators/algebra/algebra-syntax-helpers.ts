import * as evidence from '../../types/problem-guards/algebra-syntax.ts';
import {withAlgebraValidation} from './algebra-validation.ts';

export const inspectAlgebraicExpression = withAlgebraValidation('algebra-expressions', evidence.inspectAlgebraicExpression);
