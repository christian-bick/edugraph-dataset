import {Ability, Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {planModelCompatibility} from '../../../lib/model-compatibility.ts';
import {assessLabelDependencyCoverage} from '../../../lib/label-dependency-coverage.ts';
import {normalizeSchemaChoices} from '../../../lib/schema-choices.ts';
import {extractConfig} from '../../../lib/utils.ts';
import {spec as view, MeasurementPrecisionChoiceViewSchema as viewSchema} from '../../../visuals/views/measure/measurement-precision-choice/spec.ts';
import {MeasurementReportingLimitsGeneratorSchema as schema, spec} from './spec.ts';

it.each([[Scope.ObservedMeasurement, 'instrument'], [Scope.ProvidedMeasurement, 'record']] as const)(
    'keeps the reading source in the view for %s', (source, mode) => {
        const labels = [Area.NumericApproximation, Area.DecimalPrecision, Ability.CorrectnessEvaluation, source];
        expect(normalizeSchemaChoices(schema, labels, 'generator').find(entry => entry.field === 'readingPlaces')?.alternatives.map(choice => choice.labels))
            .toEqual([[Scope.HundredthDecimals], [Scope.ThousandthDecimals]]);
        for (const [precision, places] of [[Scope.HundredthDecimals, 2], [Scope.ThousandthDecimals, 3]] as const) {
            expect(extractConfig(schema, [...labels, precision, Scope.NumbersSmaller20]).config).toEqual({readingPlaces: places, range: 20});
            expect(assessLabelDependencyCoverage({generatorId: spec.generatorId, viewId: view.viewId,
                labels: [...spec.generalLabels!, ...view.generalLabels!, precision, source, Scope.NumbersSmaller20].sort(),
                resolvedAreas: [Area.NumericApproximation, Area.DecimalPrecision]}).failures).toEqual([]);
        }
        expect(extractConfig(viewSchema, labels).config.source).toBe(mode);
        expect(planModelCompatibility({id: 'precision', labels},
            {generatorId: spec.generatorId, generalLabels: spec.generalLabels, spec, schema},
            {viewId: view.viewId, generalLabels: view.generalLabels, spec: view, schema: viewSchema}).supported).toBe(true);
    });
