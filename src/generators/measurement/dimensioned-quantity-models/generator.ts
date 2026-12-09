import {GeneratorValidationError, validateConfigFields} from '../../../lib/errors.ts';
import {random} from '../../../lib/random.ts';
import type {AbstractProblem, ProblemGenerator, ProblemStub} from '../../../types/ml-engine.ts';
import type {DimensionedQuantityModelProblem} from '../../../types/problems.ts';
import {randomInteger} from '../../ratio/helpers.ts';
import {DimensionedQuantityModelsGeneratorSchema, type DimensionedQuantityModelsGeneratorConfig} from './spec.ts';

function paintCost(convert: boolean): DimensionedQuantityModelProblem {
    const coverageSquareMetresPerLitre = 2 * randomInteger(3, 7);
    const priceDollarsPerLitre = 2 * randomInteger(4, 12);
    const paintLitres = randomInteger(3, 39) / 2;
    const areaSquareMetres = paintLitres * coverageSquareMetresPerLitre;
    const recordedUnitsPerModelUnit = convert ? 100 : 1;
    return {
        kind: 'paint-cost',
        recordedArea: {value: areaSquareMetres * recordedUnitsPerModelUnit, unit: convert ? 'dm²' : 'm²'},
        recordedUnitsPerModelUnit, areaSquareMetres, coverageSquareMetresPerLitre, paintLitres, priceDollarsPerLitre,
        costDollars: paintLitres * priceDollarsPerLitre
    };
}

function tripFare(convert: boolean): DimensionedQuantityModelProblem {
    const distanceKilometres = randomInteger(5, 65) / 2;
    const rateDollarsPerKilometre = randomInteger(2, 8);
    const fixedChargeDollars = randomInteger(2, 15);
    const distanceChargeDollars = distanceKilometres * rateDollarsPerKilometre;
    const recordedUnitsPerModelUnit = convert ? 1000 : 1;
    return {
        kind: 'trip-fare',
        recordedDistance: {value: distanceKilometres * recordedUnitsPerModelUnit, unit: convert ? 'm' : 'km'},
        recordedUnitsPerModelUnit, distanceKilometres, rateDollarsPerKilometre, distanceChargeDollars,
        fixedChargeDollars, fareDollars: fixedChargeDollars + distanceChargeDollars
    };
}

export class DimensionedQuantityModelsGenerator implements ProblemGenerator<DimensionedQuantityModelProblem, DimensionedQuantityModelsGeneratorConfig> {
    type: AbstractProblem['type'] = 'measurement';
    schema = DimensionedQuantityModelsGeneratorSchema;

    generate(config: DimensionedQuantityModelsGeneratorConfig): ProblemStub<DimensionedQuantityModelProblem> {
        validateConfigFields('dimensioned-quantity-models', config, ['requireMultistep']);
        if (typeof config.requireMultistep !== 'boolean') {
            throw new GeneratorValidationError('dimensioned-quantity-models', 'The multistep requirement must be boolean.');
        }
        // A unit-guided chain always starts with reconciling unlike units. A supplied
        // formula may already use its stated input convention or need that conversion.
        const convert = config.requireMultistep || random() < 0.5;
        return {data: random() < 0.5 ? paintCost(convert) : tripFare(convert)};
    }
}
