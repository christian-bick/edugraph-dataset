import {requiredNumberLabels, type RequiredNumberQuantity} from '../../../lib/fraction-claims.ts';
import type {FractionArithmeticProblem} from '../../../types/problems.ts';

type Fraction = {numerator: number; denominator: number};
type Mixed = Fraction & {whole: number};
const integer = (value: number): RequiredNumberQuantity => ({form: 'integer', value});
const fraction = ({numerator, denominator}: Fraction): RequiredNumberQuantity => denominator === 1
    ? integer(numerator) : {form: 'fraction', numerator, denominator};
const writtenFraction = ({numerator, denominator}: Fraction): RequiredNumberQuantity => ({form: 'fraction', numerator, denominator});
const mixed = (value: Mixed): RequiredNumberQuantity => value.numerator === 0 ? integer(value.whole)
    : value.whole === 0 ? fraction(value) : {form: 'mixed', ...value};

/** Source quantities, mathematical work and answers actually assessed by the arithmetic projections. */
export function fractionArithmeticNumberLabels(data: FractionArithmeticProblem): string[] {
    switch (data.task) {
        case 'fraction-operation': {
            const operands = [data.first, data.second].map(writtenFraction);
            return requiredNumberLabels([...operands, writtenFraction(data.result)], [operands]);
        }
        case 'tenths-hundredths-addition': {
            // The learner evaluates the common-denominator addition after the required conversion.
            const operands = [data.convertedFirst, data.secondHundredths].map(writtenFraction);
            return requiredNumberLabels([writtenFraction(data.firstTenths), ...operands, writtenFraction(data.result)], [operands]);
        }
        case 'unit-fraction-multiple':
            return requiredNumberLabels([integer(data.wholeFactor), writtenFraction(data.unitFraction), writtenFraction(data.product)]);
        case 'whole-number-fraction-product':
            return requiredNumberLabels([integer(data.wholeFactor), writtenFraction(data.fractionFactor), writtenFraction(data.product)]);
        case 'decompose': {
            const groups = data.decompositions.map(({terms}) => terms.map(writtenFraction));
            const source = data.source.kind === 'mixed' ? mixed(data.source.value) : writtenFraction(data.source.value);
            return requiredNumberLabels([source, ...groups.flat()], groups);
        }
        case 'mixed-operation': {
            const originals = [data.first, data.second].map(mixed);
            const parts = [data.first, data.second].map(writtenFraction);
            return requiredNumberLabels([...originals, ...parts, mixed(data.result)], [originals]);
        }
        case 'unlike-fraction-operation': {
            const operands = [data.first, data.second].map(writtenFraction);
            const renamed = [data.firstConversion, data.secondConversion].map(({improperNumeratorAtCommonDenominator: numerator}) =>
                writtenFraction({numerator, denominator: data.commonDenominator}));
            return requiredNumberLabels([...operands, ...renamed, writtenFraction(data.resultAtCommonDenominator), fraction(data.result)], [operands]);
        }
        case 'unlike-mixed-operation': {
            const operands = [data.first, data.second].map(mixed);
            const parts = [data.first, data.second].map(writtenFraction);
            const renamed = [data.firstConversion, data.secondConversion].map(({improperNumeratorAtCommonDenominator: numerator}) =>
                writtenFraction({numerator, denominator: data.commonDenominator}));
            return requiredNumberLabels([...operands, ...parts, ...renamed, writtenFraction(data.resultAtCommonDenominator), mixed(data.result)], [operands]);
        }
    }
}
