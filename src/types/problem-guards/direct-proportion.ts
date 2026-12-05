import type {AlgebraCovariationProblem} from '../problems.ts';
import {equalAffineScalars} from './algebra-affine.ts';
import {isRecord} from './values.ts';

type DirectProportionProblem = AlgebraCovariationProblem & {
    directProportion: NonNullable<AlgebraCovariationProblem['directProportion']>;
};

/** Validate the three named witnesses after the shared covariation backbone has been checked. */
export function hasDirectProportion(data: AlgebraCovariationProblem): data is DirectProportionProblem {
    const proof = data.directProportion;
    if (!isRecord(proof) || data.equation.intercept.numerator !== 0) return false;
    const origin = data.table.find(row => row.rowId === proof.originRowId);
    const unit = data.table.find(row => row.rowId === proof.unitRowId);
    const comparison = data.table.find(row => row.rowId === proof.comparisonRowId);
    return !!origin && origin.value.input.numerator === 0 && origin.value.output.numerator === 0
        && !!unit && equalAffineScalars(unit.value.input, {numerator: 1, denominator: 1})
        && equalAffineScalars(unit.value.output, data.equation.slope)
        && !!comparison && comparison.value.input.denominator === 1 && comparison.value.input.numerator > 1
        && data.graph.tablePoints.some(point => point.rowId === origin.rowId)
        && data.graph.tablePoints.some(point => point.rowId === unit.rowId)
        && data.graph.tablePoints.some(point => point.rowId === comparison.rowId);
}
