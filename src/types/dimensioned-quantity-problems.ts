/**
 * The recorded input may use a smaller unit than the formula. Its value divided
 * by recordedUnitsPerModelUnit equals the input in the model's unit. Each model
 * carries the exact intermediate and final quantities for the same relationship.
 */
export type DimensionedQuantityModelProblem =
    | Readonly<{
        kind: 'paint-cost';
        recordedArea: Readonly<{value: number; unit: 'm²' | 'dm²'}>;
        recordedUnitsPerModelUnit: 1 | 100;
        areaSquareMetres: number;
        coverageSquareMetresPerLitre: number;
        paintLitres: number;
        priceDollarsPerLitre: number;
        costDollars: number;
    }>
    | Readonly<{
        kind: 'trip-fare';
        recordedDistance: Readonly<{value: number; unit: 'km' | 'm'}>;
        recordedUnitsPerModelUnit: 1 | 1000;
        distanceKilometres: number;
        rateDollarsPerKilometre: number;
        distanceChargeDollars: number;
        fixedChargeDollars: number;
        fareDollars: number;
    }>;
