import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {matchTarget} from '../../../lib/matching.ts';
import {getAcceptedGeneratorProblemTypes, getGeneratorProblemType, getViewToProblemTypeMap} from '../../../lib/type-parser.ts';
import {spec as equivalenceSource} from '../../../spec/ccss/grade-07.ts';
import {AlgebraEquivalentFormInterpretationViewSchema as schema, spec as view} from '../../../visuals/views/operations/algebra-equivalent-form-interpretation/spec.ts';
import {spec as legacy} from '../algebra-expression-equivalence/spec.ts';
import {spec} from './spec.ts';

it('lets only the narrow score-context producer satisfy the authored interpretation target', () => {
    const target = equivalenceSource.find(target => target.id.startsWith('7.EE.A.2-interpret-equivalent-forms~'))!;
    const type = getViewToProblemTypeMap()[view.viewId];
    expect(target).toBeDefined();
    expect(getAcceptedGeneratorProblemTypes(type)).toEqual(['AlgebraScoreContextProblem']);
    const leaf = {viewId: view.viewId, problemType: type, spec: view, schema, supportedLabels: [...view.generalLabels!]};
    expect(matchTarget(target, {
        generatorId: spec.generatorId, labels: [...spec.generalLabels!], problemType: getGeneratorProblemType(spec.generatorId), spec
    }, leaf).matched).toBe(true);
    expect(matchTarget(target, {
        generatorId: legacy.generatorId, labels: [Area.AlgebraicExpression, Area.AlgebraicEquivalence],
        problemType: getGeneratorProblemType(legacy.generatorId), spec: legacy
    }, leaf)).toEqual({matched: false, reason: 'incompatible-type'});
});
