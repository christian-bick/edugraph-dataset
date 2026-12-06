import {Ability, Area, Scope} from 'edugraph-ts';
import {describe, expect, it} from 'vitest';
import {planModelCompatibility} from '../../lib/model-compatibility.ts';
import {spec as fractionNumberLineSource} from '../../spec/ccss/grade-03.ts';
import {spec as measurement, MeasurementNumberLineGeneratorSchema} from '../../generators/measurement/measurement-number-line/spec.ts';
import {spec as rational, RationalNumberlineValuesGeneratorSchema} from '../../generators/number/rational-numberline-values/spec.ts';
import {spec as measuringView} from '../views/measurement/measurement-number-line/spec.ts';
import {spec as positioningView} from '../views/numbers/numbers-rational-line-positioning/spec.ts';

const constructionTargets = fractionNumberLineSource.filter(target => /^3\.NF\.A\.2[ab]-/.test(target.id));

describe.each([
    [measurement, MeasurementNumberLineGeneratorSchema, measuringView, Scope.MeterScale],
    [rational, RationalNumberlineValuesGeneratorSchema, positioningView, Scope.NumbersWithoutNegatives]
] as const)('supplied scale positioning', (generator, schema, view, context) => {
    const plan = (labels: string[]) => planModelCompatibility({id: 'position', labels},
        {generatorId: generator.generatorId, generalLabels: generator.generalLabels, schema, spec: generator},
        {viewId: view.viewId, generalLabels: view.generalLabels, schema: {}, spec: view});

    it('reserves the three Grade 3 unit-construction and iteration targets for their own model', () => {
        expect(constructionTargets).toHaveLength(3);
        for (const {labels} of constructionTargets) expect(plan(labels).supported).toBe(false);
    });

    it('retains explicit positioning of a unit fraction in a supplied measurement or rational context', () => {
        const labels = [Area.NumerationWithFractions, Scope.Numberline, Scope.UnitFractions, Ability.VisualArticulation, context];
        expect(plan(labels).supported).toBe(true);
    });
});
