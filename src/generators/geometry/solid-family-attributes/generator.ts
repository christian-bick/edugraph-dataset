import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {SolidFamily, SolidFamilyShape} from '../../../types/geometry-classification.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {SolidFamilyAttributesProblem} from '../../../types/problems.ts';
import {solidFamilies, SolidFamilyAttributesGeneratorSchema, type SolidFamilyAttributesGeneratorConfig} from './spec.ts';

const integer = (low: number, high: number) => low + Math.floor(random() * (high - low + 1));

function shape(family: SolidFamily): SolidFamilyShape {
    if (family !== 'prism' && family !== 'pyramid') return {family};
    const sides = [3, 4, 5] as const;
    return {family, baseSides: sides[integer(0, 2)]!};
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
        const solids = [shape(family), shape(family), shape(contrast)] as const;
        const order = integer(0, 2);
        return {data: {kind: 'solid-family-attributes', solids: [solids[order]!, solids[(order + 1) % 3]!, solids[(order + 2) % 3]!]}};
    }
}
