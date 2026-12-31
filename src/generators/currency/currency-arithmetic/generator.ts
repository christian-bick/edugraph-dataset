import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CurrencyAmount, CurrencyArithmeticProblem} from '../../../types/problems.ts';
import {CurrencyArithmeticGeneratorConfig, CurrencyArithmeticGeneratorSchema} from './spec.ts';
import {simpleCurrencyRows, buildCurrencyCoinProblem, pendingCurrencyTicketsForRange, selectCurrencyTicket} from './numeric-domain.ts';

function subset<T>(rows: readonly T[], indices?: readonly number[]) {
    const selected = indices ? indices.map(index => rows[index]!) : rows;
    if (!selected.length || selected.some(row => !row)) {
        throw new GeneratorValidationError('currency-arithmetic', 'Unsupported monetary range or operand widths.');
    }
    return selected;
}

export class CurrencyArithmeticGenerator implements ProblemGenerator<CurrencyArithmeticProblem, CurrencyArithmeticGeneratorConfig> {
    type: AbstractProblem['type'] = 'arithmetic';
    schema = CurrencyArithmeticGeneratorSchema;

    generate(config: CurrencyArithmeticGeneratorConfig): ProblemStub<CurrencyArithmeticProblem> | null {
        validateConfigFields('currency-arithmetic', config, ['profile']);
        const profile = config.profile!;
        const {operation, useBanknotes, coinCents, range, indices} = profile;
        if (operation !== 'addition' && operation !== 'subtraction') return null;
        const rows = simpleCurrencyRows(profile);
        if (rows) {
            const choices = subset(rows, indices);
            const row = choices[Math.floor(random() * choices.length)]!;
            const denominationCents = coinCents ?? 100;
            const amount = (count: number): CurrencyAmount => ({
                items: [{kind: useBanknotes ? 'banknote' : 'coin', denominationCents, count}],
                totalCents: count * denominationCents
            });
            return {data: {operation, amounts: [amount(row.first), amount(row.second)], answerCents: row.answer * denominationCents}};
        }
        const tickets = subset(pendingCurrencyTicketsForRange(operation, useBanknotes, coinCents!, range), indices);
        return {data: buildCurrencyCoinProblem(operation, useBanknotes, coinCents!, selectCurrencyTicket(tickets, random))};
    }
}
