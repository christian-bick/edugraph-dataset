import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planCompatibility} from '../../../lib/compatibility.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {spec as msaTargets} from '../../../spec/kmk/secondary-msa.ts';
import {ChartSettingsPreviewViewSchema, spec as view} from '../../../visuals/views/data/chart-settings-preview/spec.ts';
import {ChartSourceRangesGeneratorSchema, spec} from './spec.ts';

it('reuses raw numerical observations across counts and summaries without assigning a chart format', () => {
    const resolve = ChartSourceRangesGeneratorSchema.source[1];
    expect(resolve([Area.FrequencyDistribution])).toBe('observations');
    expect(resolve([Area.Median, Area.Quartile])).toBe('observations');
    expect(resolve([Area.RelativeFrequency])).toBe('categories');
    expect(resolve([Area.StatisticalVariable])).toBe('series');
});

it('preserves all five KMK chart routes and rejects a pie chart of raw heights', () => {
    function plan(targetLabels: readonly string[], viewRules = view.compatibility) {
        return planCompatibility({
            identity: {targetId: 'chart-source-regression', generatorId: spec.generatorId, viewId: view.viewId},
            targetLabels, generatorLabels: spec.generalLabels, viewLabels: view.generalLabels,
            fields: [...normalizeSchemaChoices(ChartSourceRangesGeneratorSchema, targetLabels, 'generator'),
                ...normalizeSchemaChoices(ChartSettingsPreviewViewSchema, targetLabels, 'view')],
            viewRules
        });
    }
    const targets = msaTargets.filter(({id}) => id.startsWith('KMK.MSA22.im.b9f-digital-chart~'));
    expect(targets).toHaveLength(5);
    for (const {id, labels} of targets) {
        expect(plan(labels).supported, id).toBe(true);
    }
    const crossedLabels = [...view.generalLabels, Scope.PieChart, Area.FrequencyDistribution];
    expect(plan(crossedLabels, view.compatibility?.filter(rule => rule.id !== 'chart-source-profile')).supported).toBe(true);
    expect(plan(crossedLabels)).toMatchObject({supported: false, reason: 'incompatible-rules'});
});
