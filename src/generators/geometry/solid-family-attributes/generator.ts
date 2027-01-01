import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {SolidFamily, SolidFamilyShape} from '../../../types/geometry-classification.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SolidFamilyAttributesProblem} from '../../../types/problems.ts';
import {solidFamilies, SolidFamilyAttributesGeneratorSchema, type SolidFamilyAttributesGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

function shape(family: SolidFamily, radius: number, tiltDegrees: number): SolidFamilyShape {
    const dimensions = {radius, tiltDegrees};
    if (family === 'sphere') return {...dimensions, family};
    const height = integer(55, 92);
    if (family === 'cone' || family === 'cylinder') return {...dimensions, family, height};
    const sides = [3, 4, 5] as const;
    return {...dimensions, family, height, baseSides: sides[integer(0, 2)]!, baseRotationDegrees: integer(0, 359)};
}

export class SolidFamilyAttributesGenerator implements ProblemGenerator<SolidFamilyAttributesProblem, SolidFamilyAttributesGeneratorConfig> {
    type: AbstractProblem['type'] = 'shape';
    schema = SolidFamilyAttributesGeneratorSchema;

    generate(config: SolidFamilyAttributesGeneratorConfig): ProblemStub<SolidFamilyAttributesProblem> {
        validateConfigFields('solid-family-attributes', config, ['family']);
        const family = config.family!;
        if (!solidFamilies.some(([, candidate]) => candidate === family)) {
            throw new GeneratorValidationError('solid-family-attributes', 'Expected a supported solid family.');
        }
        const otherFamilies = solidFamilies.map(([, candidate]) => candidate).filter(candidate => candidate !== family);
        const contrast = otherFamilies[integer(0, otherFamilies.length - 1)]!;
        const first = shape(family, integer(20, 25), -integer(16, 40));
        const second = shape(family, integer(33, 40), integer(13, 35));
        const third = shape(contrast, integer(26, 32), (integer(0, 1) === 0 ? -1 : 1) * integer(12, 34));
        const solids = [first, second, third] as const;
        const order = integer(0, 2);
        return {data: {kind: 'solid-family-attributes', solids: [solids[order]!, solids[(order + 1) % 3]!, solids[(order + 2) % 3]!]}};
    }
}
