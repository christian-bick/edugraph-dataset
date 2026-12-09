import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import type {SelectionEvent} from '../../../types/combinatorial-event-problems.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {CombinatorialEventSelectionsProblem} from '../../../types/problems.ts';
import {combinatorialEvent} from '../../../types/problem-guards/combinatorial-event.ts';
import {pick,randomInteger} from '../../ratio/helpers.ts';
import {CombinatorialEventSelectionsGeneratorSchema, type CombinatorialEventSelectionsGeneratorConfig} from './spec.ts';

const names = ['Ada','Ben','Cam','Devi','Eli','Faye','Gus','Hana','Idris','Jia','Kai','Luz'];
export class CombinatorialEventSelectionsGenerator implements ProblemGenerator<CombinatorialEventSelectionsProblem,CombinatorialEventSelectionsGeneratorConfig> {
    type = 'statistics' as const;
    schema = CombinatorialEventSelectionsGeneratorSchema;
    generate(config:CombinatorialEventSelectionsGeneratorConfig): ProblemStub<CombinatorialEventSelectionsProblem> {
        validateConfigFields('combinatorial-event-selections',config,['method']);
        const {method} = config;
        if (method !== 'podium' && method !== 'lineup' && method !== 'committee') {
            throw new GeneratorValidationError('combinatorial-event-selections','Choose a podium, lineup or committee.');
        }
        const n = randomInteger(4,8), begin = randomInteger(0,names.length-1);
        const entrants = Array.from({length:n},(_,i) => names[(begin+i)%names.length]!);
        const first = pick(entrants), second = pick(entrants.filter(person => person !== first));
        const k = method === 'lineup' ? n : randomInteger(2,Math.min(4,n-1));
        const event:SelectionEvent = method === 'podium' ? {kind:method,fixedPlace:randomInteger(1,k)}
            : method === 'lineup' ? {kind:method,rule:pick(['ordered-adjacent','fixed-ends'])} : {kind:method,rule:pick(['include-both','include-exclude'])};
        return {data:combinatorialEvent(entrants,k,[first,second],event)};
    }
}
