import {Scope} from 'edugraph-ts';
import {selectExactLabelMap} from '../../../lib/resolvers.ts';

const choices = [[Scope.ProbabilityTree, 'tree'], [Scope.TwoWayTable, 'table']] as const;
export const twoStageRepresentation = [choices.map(([label]) => label), selectExactLabelMap(choices), choices.map(([label]) => [label])] as const;
