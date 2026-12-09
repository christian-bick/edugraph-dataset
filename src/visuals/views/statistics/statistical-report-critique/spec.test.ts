import {Area} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {implementationTodos, spec as active} from '../../../../spec/ccss/highschool-s-ic.ts';
import {planModelCompatibility} from '../../../../lib/model-compatibility.ts';
import {
    spec as frameSpec,
    PopulationSamplingFramesGeneratorSchema as frameSchema
} from '../../../../generators/statistics/population-sampling-frames/spec.ts';
import {
    spec as studySpec,
    StudyDesignCasesGeneratorSchema as studySchema
} from '../../../../generators/statistics/study-design-cases/spec.ts';
import {
    spec as marginSpec,
    SamplingErrorSimulationsGeneratorSchema as marginSchema
} from '../../../../generators/statistics/sampling-error-simulations/spec.ts';
import {spec, StatisticalReportCritiqueViewSchema} from './spec.ts';
it('preserves one exact report evidence owner for each of the three claims', () => {
    const leaf = {viewId: spec.viewId, generalLabels: spec.generalLabels, schema: StatisticalReportCritiqueViewSchema, spec};
    const targets = [...implementationTodos, ...active].filter(t => t.id.startsWith('S-IC.B.6-'));
    expect(targets.length).toBe(3);
    for (const [owner, schema, area] of [
        [frameSpec, frameSchema, Area.SamplingDesign],
        [studySpec, studySchema, Area.AssociationAndCausation],
        [marginSpec, marginSchema, Area.MarginOfError]
    ] as const) {
        const model = {generatorId: owner.generatorId, generalLabels: owner.generalLabels, schema, spec: owner};
        for (const target of targets)
            expect(planModelCompatibility(target, model, leaf).supported).toBe(target.labels.includes(area));
    }
});
