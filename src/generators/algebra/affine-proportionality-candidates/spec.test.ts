import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {enumerateDependencyAuditSelections} from '../../../lib/label-dependency-audit.ts';
import {matchTargets} from '../../../lib/matching.ts';
import {getAcceptedGeneratorProblemTypes, getGeneratorProblemType, getViewToProblemTypeMap} from '../../../lib/type-parser.ts';
import {spec as proportionalitySource} from '../../../spec/ccss/grade-07.ts';
import {extractSchemaLabels} from '../../../types/schema.ts';
import {ProportionalRelationshipClassificationViewSchema as schema, spec as view} from '../../../visuals/views/operations/proportional-relationship-classification/spec.ts';
import {spec as throughOrigin} from '../proportionality-candidates/spec.ts';
import {spec as legacy} from '../algebra-covariation/spec.ts';
import {spec as affine} from './spec.ts';

it('matches both Grade 7 representations to the two narrow producers', () => {
    const type = getViewToProblemTypeMap()[view.viewId];
    const accepted = getAcceptedGeneratorProblemTypes(type);
    expect(accepted).toContain('AffineProportionalityCandidateProblem');
    expect(accepted).toContain('ProportionalityCandidateProblem');
    expect(accepted).not.toContain('AlgebraCovariationProblem');
    const generators = [affine, throughOrigin, legacy].map(spec => ({generatorId: spec.generatorId, labels: [...spec.generalLabels!],
        spec, problemType: getGeneratorProblemType(spec.generatorId)}));
    const targets = proportionalitySource.filter(target => target.id.startsWith('7.RP.A.2a-classify-proportionality~'));
    expect(targets).toHaveLength(2);
    const {tuples} = matchTargets(targets, generators, [{viewId: view.viewId, problemType: type, spec: view, schema,
        supportedLabels: [...view.generalLabels!, ...extractSchemaLabels(schema)]}]);
    expect(tuples).toHaveLength(4);
    for (const target of targets) expect(tuples.filter(tuple => tuple.target.id === target.id).map(tuple => tuple.generatorId).sort())
        .toEqual([affine.generatorId, throughOrigin.generatorId].sort());
    expect(affine.generalLabels).toEqual([Area.NumericFunction, Area.Equation, Area.ProportionIdentification]);
    for (const tuple of tuples) {
        const {selections} = enumerateDependencyAuditSelections(tuple.plan);
        expect(selections).toHaveLength(1);
        const {labels} = selections[0];
        expect(labels.includes(Scope.SingleFrameOfReference)).toBe(
            tuple.generatorId === throughOrigin.generatorId && labels.includes(Scope.CartesianCoordinateSystem));
    }
});
