import {resolve} from 'node:path';
import {describe, expect, it} from 'vitest';
import {loadGeneratorCatalog, loadViewCatalog} from '../../lib/generation.ts';
import {matchTargets, matchTarget} from '../../lib/matching.ts';
import {generatePlannedDraw} from '../../lib/planned-generation.ts';
import {spec as fractionalAreaSource, implementationTodos} from '../../spec/ccss/grade-05.ts';
import {rectangleNumberProfiles} from './rectangle-area-profiles.ts';

const root=resolve(import.meta.dirname,'../../..');
const producers=['fraction-rectangle-area','fraction-rectangle-lattice-product','fraction-rectangle-tiling'];
const views=['fractions-rectangle-area','fractions-area-product-construction','fractions-area-tiling-understanding'];
const relations=['area-product','lattice-product','tiling-proof'] as const;

describe('rectangle relation routing and authoritative profile plans', () => {
    it('retains the three target/view routes while strictly separating their complete payloads', async () => {
        const [gs,vs]=await Promise.all([
            loadGeneratorCatalog(undefined,undefined,new Map(producers.map(id=>[id,resolve(root,'src/generators/fraction',id,'spec.ts')]))),
            loadViewCatalog(undefined,undefined,new Map(views.map(id=>[id,resolve(root,'src/visuals/views/fractions',id,'spec.ts')])))
        ]);
        const targets=[...fractionalAreaSource,...implementationTodos];
        const tuples=matchTargets(targets,gs,vs).tuples;
        expect(tuples.map(t=>[t.target.id.split('~')[0],t.generatorId,t.viewId]).sort()).toEqual([
            ['5.NF.B.4b-calculate-fractional-area',producers[0],views[0]],
            ['5.NF.B.4b-represent-fraction-product',producers[1],views[1]],
            ['5.NF.B.4b-tile-fractional-rectangle',producers[2],views[2]]
        ].sort());
        for(const tuple of tuples) {
            const index=producers.indexOf(tuple.generatorId),g=gs.find(g=>g.generatorId===tuple.generatorId)!,v=vs.find(v=>v.viewId===tuple.viewId)!;
            const profiles=rectangleNumberProfiles[relations[index]!];
            expect(tuple.plan.domains).toHaveLength(1);
            expect(tuple.plan.domains[0]!.alternatives).toHaveLength(profiles.length);
            for(const other of vs.filter(other=>other.viewId!==v.viewId))expect(matchTarget(tuple.target,g,other)).toEqual({matched:false,reason:'incompatible-type'});
            for(let seed=0;seed<12;seed++) {
                const input={generator:g.generator,generatorSpec:g.spec,viewSchema:v.schema,viewSpec:v.spec,plan:tuple.plan,
                    sampleKey:`${tuple.target.id}#${g.generatorId}#${v.viewId}#train#question#inst:0`,attempt:1,seed};
                const draw=generatePlannedDraw(input);
                expect(draw.stub!.data.kind).toBe(tuple.generatorId);
                expect(generatePlannedDraw({...input,replay:draw.replay})).toEqual(draw);
                expect(draw.labels).toEqual([...draw.labels].sort());
            }
        }
    });
});
