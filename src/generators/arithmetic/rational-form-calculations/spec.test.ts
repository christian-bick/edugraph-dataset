import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {getAcceptedGeneratorProblemTypes} from '../../../lib/type-parser.ts';
import {findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {RationalFormCalculationsGeneratorSchema as schema} from './spec.ts';

it('selects only the requested equivalence and feeds the form-only view contract', () => {
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(schema.form[1]([Area.DecimalEquivalence])).toBe('decimal');
    expect(schema.form[1]([Area.PercentageEquivalence])).toBe('percentage');
    expect(getAcceptedGeneratorProblemTypes('RationalFormCalculationProblem')).toEqual(['RationalFormCalculationProblem']);
});
