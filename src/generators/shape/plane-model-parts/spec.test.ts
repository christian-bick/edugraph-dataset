import {Area, Scope} from 'edugraph-ts';
import {expect, it} from 'vitest';
import {extractConfig} from '../../../lib/utils.ts';
import {PlaneModelPartsGeneratorSchema, spec} from './spec.ts';

it.each([[Scope.Patternblocks, 'pattern-blocks'], [Scope.DigitalGeometryTool, 'digital-tiles']] as const)
    ('selects only the requested %s medium', (label, material) => {
        const selected = extractConfig(PlaneModelPartsGeneratorSchema, [label]);
        expect(selected.config).toEqual({material});
        expect(selected.resolvedLabels).toEqual([label]);
        expect(spec.generalLabels).toEqual([Area.ShapeSynthesis, Scope.TwoDimensional]);
    });
