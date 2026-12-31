import {getTargetPolicyLabels} from '../../../../lib/compatibility.ts';
import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {OperationsPatternGenerationTableViewSchema, spec} from './spec.ts';

describe('operations-pattern-generation-table view spec', () => {
    it('owns invariant pattern procedure execution', () => {
        expect(spec.generalLabels).toEqual([
            Scope.ArabicNumerals,
            Ability.ProcedureExecution
        ]);
        expect(getTargetPolicyLabels(spec.compatibility, 'require')).toEqual([Area.PatternGeneration]);
        expect(OperationsPatternGenerationTableViewSchema).toEqual({});
        expect(getTargetPolicyLabels(spec.compatibility, 'reject')).toEqual([]);
    });
});
