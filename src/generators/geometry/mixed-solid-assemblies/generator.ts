import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import {measureSolidAssembly, type MixedSolidAssemblyProblem, type SolidAssemblyGeometry} from '../../../types/mixed-solid-assembly.ts';
import {type MixedSolidAssembliesGeneratorConfig, MixedSolidAssembliesGeneratorSchema} from './spec.ts';

function dimensions(shape: SolidAssemblyGeometry['shape']): SolidAssemblyGeometry {
    const baseHeight = 4 + Math.floor(random() * 6);
    const size = 1 + Math.floor(random() * 3);
    if (shape === 'prism-pyramid') return {shape, baseHeight, side: 8 * size, topHeight: 3 * size, slant: 5 * size};
    if (shape === 'prism-cylinder') return {shape, baseHeight, side: 6 * size, radius: 2 * size, topHeight: size + 2};
    if (shape === 'cylinder-cone') return {shape, baseHeight, radius: 4 * size, topHeight: 3 * size, slant: 5 * size};
    return {shape, baseHeight, radius: 3 * size};
}

export class MixedSolidAssembliesGenerator implements ProblemGenerator<MixedSolidAssemblyProblem, MixedSolidAssembliesGeneratorConfig> {
    type = 'shape' as const;
    schema = MixedSolidAssembliesGeneratorSchema;

    generate(config: MixedSolidAssembliesGeneratorConfig): ProblemStub<MixedSolidAssemblyProblem> {
        validateConfigFields('mixed-solid-assemblies', config, ['shape']);
        const {shape} = config;
        if (shape !== 'prism-pyramid' && shape !== 'prism-cylinder' && shape !== 'cylinder-cone' && shape !== 'cylinder-caps') {
            throw new GeneratorValidationError('mixed-solid-assemblies', 'Choose one assembly with matching contact faces.');
        }
        return {data: measureSolidAssembly(dimensions(shape))};
    }
}
