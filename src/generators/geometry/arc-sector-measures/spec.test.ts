import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {extractConfig, findSchemaFallbackContractIssues} from '../../../lib/utils.ts';
import {ArcSimilarityExplanationViewSchema as arcSchema, spec as arc} from '../../../visuals/views/geometry/arc-similarity-explanation/spec.ts';
import {RadianDefinitionViewSchema as radianSchema, spec as radian} from '../../../visuals/views/geometry/radian-definition/spec.ts';
import {SectorAreaDerivationViewSchema as sectorSchema, spec as sector} from '../../../visuals/views/geometry/sector-area-derivation/spec.ts';
import {ArcSectorMeasuresGeneratorSchema as schema, spec} from './spec.ts';

const generator = {generatorId:spec.generatorId,generalLabels:spec.generalLabels,schema,spec};
const views = [{viewId:arc.viewId,generalLabels:arc.generalLabels,schema:arcSchema,spec:arc},
    {viewId:radian.viewId,generalLabels:radian.generalLabels,schema:radianSchema,spec:radian},
    {viewId:sector.viewId,generalLabels:sector.generalLabels,schema:sectorSchema,spec:sector}];
it.each([
    {relation:'similar-arcs', view:arc.viewId, labels:[Area.SimilarityRelation,Area.Dilation,Ability.DeductiveReasoning,Ability.TextualArticulation]},
    {relation:'radian-ratio', view:radian.viewId, labels:[Scope.RadianScale,Ability.ConceptDerivation,Ability.TextualArticulation]},
    {relation:'sector-share', view:sector.viewId, labels:[Scope.RadianScale,Area.CircularSector,Area.AreaCalculation,Ability.ProcedureDerivation]}
])('matches only $view for $relation', ({relation,view,labels}) => {
    const target = {id:view,labels:[Area.ArcSectorProportionality,...labels]};
    expect(findSchemaFallbackContractIssues(schema)).toEqual([]);
    expect(extractConfig(schema,target.labels).config.relation).toBe(relation);
    expect(views.filter(v => planModelCompatibility(target,generator,v).supported).map(v => v.viewId)).toEqual([view]);
});
it('keeps the existing derivation for whole-circle measures outside the three sector leaves', () => {
    const target = {id:'whole-circle',labels:[Area.Circle,Area.AreaCalculation,Ability.ProcedureDerivation]};
    expect(views.some(v => planModelCompatibility(target,generator,v).supported)).toBe(false);
});
