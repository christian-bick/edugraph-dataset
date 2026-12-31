import type {ReactNode} from 'react';
import {isMeasuredQuantitySetProblem} from '../../../types/problem-guards/measured-quantity-set.ts';
import type {MeasuredQuantitySetProblem, MeasuredQuantityUnit} from '../../../types/problems.ts';
import {validateProblemData, ViewValidationError} from '../../helpers/validation.ts';

const unitSymbols: Record<MeasuredQuantityUnit, string> = {
    euro: '€',
    metre: 'm',
    minute: 'min',
    kilogram: 'kg',
    'square-metre': 'm²',
    'cubic-metre': 'm³'
};

export function validateMeasuredQuantitySet(viewId: string, data: unknown): MeasuredQuantitySetProblem {
    validateProblemData(viewId, data, ['kind', 'unit', 'values']);
    if (!isMeasuredQuantitySetProblem(data)) {
        throw new ViewValidationError(viewId, 'Expected like-unit positive measurements with at least three distinct values.');
    }
    return data;
}

export function MeasuredQuantity({value, unit}: {value: number; unit: MeasuredQuantityUnit}) {
    return <span className="whitespace-nowrap font-mono">{`${value} ${unitSymbols[unit]}`}</span>;
}

export function MeasuredQuantityExercise({instruction, children}: {instruction: string; children: ReactNode}) {
    return (
        <main className="w-[660px] max-w-full space-y-4 rounded-2xl bg-white p-6 font-sans text-slate-900">
            <h1 className="text-center text-xl font-bold">{instruction}</h1>
            {children}
        </main>
    );
}
