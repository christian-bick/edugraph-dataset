/** The linked contexts draw exact whole-cent results at both stages. */
export const applicationProfiles = [
    {context: 'markdown-tax', firstOperation: 'decrease', firstRates: [10, 20], secondOperation: 'increase', secondRates: [4, 8]},
    {context: 'markup-discount', firstOperation: 'increase', firstRates: [20, 30], secondOperation: 'decrease', secondRates: [10, 25]},
    {context: 'gratuity-fee', firstOperation: 'increase', firstRates: [15, 20], secondOperation: 'increase', secondRates: [2, 4]},
    {context: 'commission-fee', firstOperation: 'retain', firstRates: [10, 20], secondOperation: 'decrease', secondRates: [5, 10]},
    'simple-interest'
] as const;
export const startingAmounts = [40, 50, 60] as const;
export const interestRates = [3, 5, 8] as const;
export const interestYears = [2, 3] as const;
export const comparisonBases = [24, 40, 60] as const;
export const gapFractions = [[1, 20], [1, 8], [3, 20]] as const;
