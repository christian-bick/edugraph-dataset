import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {PlaneModelPartsGeneratorSchema, spec} from './spec.ts';

it.each([Scope.Patternblocks, Scope.DigitalGeometryTool])
    ('generates the same geometric evidence for %s', label => {
        const selected = extractConfig(PlaneModelPartsGeneratorSchema, [label]);
        expect(selected.config).toEqual({});
        expect(selected.resolvedLabels).toEqual([]);
        expect(spec.generalLabels).toEqual([Area.ShapeSynthesis, Scope.TwoDimensional]);
    });
