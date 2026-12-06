# CCSS High School S-ID Target-Spec Plan

## Source Scope

The tracked CCSS tree places these leaves in High School Mathematics, Statistics & Probability, domain S-ID. The planned target file is `src/spec/ccss/highschool-s-id.ts`.

| Leaf | Source quotation |
|---|---|
| `S-ID.A.1` | “Represent data with plots on the real number line (dot plots, histograms, and box plots).” |
| `S-ID.A.2` | “Use statistics appropriate to the shape of the data distribution to compare center (median, mean) and spread (interquartile range, standard deviation) of two or more different data sets.” |
| `S-ID.A.3` | “Interpret differences in shape, center, and spread in the context of the data sets, accounting for possible effects of extreme data points (outliers).” |
| `S-ID.A.4` | “Use the mean and standard deviation of a data set to fit it to a normal distribution and to estimate population percentages. Recognize that there are data sets for which such a procedure is not appropriate. Use calculators, spreadsheets, and tables to estimate areas under the normal curve.” |
| `S-ID.B.5` | “Summarize categorical data for two categories in two-way frequency tables. Interpret relative frequencies in the context of the data (including joint, marginal, and conditional relative frequencies). Recognize possible associations and trends in the data.” |
| `S-ID.B.6a` | “Fit a function to the data; use functions fitted to data to solve problems in the context of the data. Use given functions or choose a function suggested by the context. Emphasize linear and exponential models.” |
| `S-ID.B.6b` | “Informally assess the fit of a function by plotting and analyzing residuals.” |
| `S-ID.B.6c` | “Fit a linear function for a scatter plot that suggests a linear association.” |
| `S-ID.C.7` | “Interpret the slope (rate of change) and the intercept (constant term) of a linear model in the context of the data.” |
| `S-ID.C.8` | “Compute (using technology) and interpret the correlation coefficient of a linear fit.” |
| `S-ID.C.9` | “Distinguish between correlation and causation.” |

The parent `S-ID.B.6` supplies the common setting, “Represent data on two quantitative variables on a scatter plot, and describe how the variables are related.” Its child plans use paired quantitative measurements. In particular, the model-selection task asks the learner to construct the scatter plot and describe the observed relationship before choosing a family.

## Proposed Disposition

### Proposed Active Targets

| Prefix / competency | Builder dimensions (permutations) | Required artifact evidence | Expected production matches |
|---|---|---|---|
| `S-ID.A.1-construct-numerical-distribution-plot` — Represent a numerical distribution on a real-number axis. | `Ability.VisualArticulation`. Apply one group from (`Area.FrequencyDistribution`, `Scope.LinePlot`) or (`Area.FrequencyDistribution`, `Scope.Histogram`) or (`Area.Quartile`, `Area.Median`, `Scope.BoxPlot`) | From the raw observations, stack marks at values, bin frequencies using supplied interval boundaries, or locate the median and quartiles and draw the box and whiskers on the labeled scale. | `numerical-data#numerical-distribution-plot` for each display. `measurement-data#measurement-line-plot` also realizes the dot plot. |
| `S-ID.B.5-construct-two-way-frequency-table` — Summarize paired categorical records in a two-way count table. | `Area.FrequencyDistribution`, `Scope.TwoWayTable`, `Ability.VisualArticulation`. | Provide both category values for each individual and a blank table. Tally joint cells and complete both margins and the grand total. | `bivariate-categorical-data#two-way-table-construction` |
| `S-ID.B.5-assess-categorical-association` — Recognize possible association by comparing within-group proportions. | `Area.ConditionalRelativeFrequency`, `Area.ContingencyAssociation`, `Scope.TwoWayTable`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation`. | Compute within-group shares for a common category, compare them and state what they suggest about association. Equal shares support a no-association case. | `bivariate-categorical-data#conditional-association-interpretation` |
| `S-ID.C.7-interpret-linear-model-parameters` — Interpret slope and intercept together in context. | `Area.RegressionModel`, `Area.AffineExpressionDependence`, `Area.AverageRateOfChange`, `Area.ConstantTerm`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.Interpretation`. | From paired measurements and a fitted equation, explain the modeled response change per unit input and the predicted response at zero. Use the measurement units and qualify extrapolation when zero lies outside the observed range. | `bivariate-measurements#bivariate-parameter-interpretation` |

### Proposed Beyond-Scope Entries

None.

### Proposed Intentional Equivalences

| Definition pair | Reason |
|---|---|
| `S-ID.A.1-construct-numerical-distribution-plot` ↔ `6.SP.B.4-construct-numerical-distribution-plot` | Both require constructing the same dot, histogram and box displays for one numerical variable on a number line. Each asks for all the same construction conventions over the same domain. |
| `S-ID.B.5-assess-categorical-association` ↔ `8.SP.A.4-assess-conditional-association` | Each requires comparing within-group proportions for the same outcome to judge evidence of association between paired categorical variables. Constructing the table and interpreting particular entries remain separate competencies in each file. |
| `S-ID.C.7-interpret-linear-model-parameters` ↔ `8.SP.A.3-interpret-statistical-model-parameters` | Each requires interpreting both the fitted change per input unit and the model value at zero for bivariate numerical data in context. The separate Grade 8 prediction task uses the equation to solve for a numerical estimate. |

### Proposed Ontology TODOs

None.

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand and ＋ means new. New module ids identify proposed owners.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `S-ID.A.2-compare-shape-appropriate-summaries` — Choose shape-appropriate statistics and compare data sets. | `Area.EmpiricalDistributionShape`, `Ability.ProcedureApplicability`, `Ability.ResultInterpretation`. Apply one group from (`Area.ArithmeticMean`, `Area.DataStandardDeviation`) or (`Area.Median`, `Area.InterquartileRange`) | Show comparable groups, their distributions and units. Require the learner to choose a defensible center/spread pair, justify it from distribution shape and compare both summaries in context. | `comparative-distribution-summaries` | ＋ `comparative-numerical-distributions` | ＋ `distribution-summary-comparison` |
| `S-ID.A.3-interpret-distribution-differences` — Interpret distribution differences and the effect of an extreme observation. | `Area.EmpiricalDistributionShape`, `Area.StatisticalOutlier`, `Ability.ResultInterpretation`. Apply one group from (`Area.ArithmeticMean`, `Area.DataStandardDeviation`) or (`Area.Median`, `Area.InterquartileRange`) | Ask what the groups’ differences in shape, center and spread mean in context. Show enough information to check how retaining or omitting an extreme value changes the comparison, including cases with little change in a resistant summary. | `comparative-distribution-summaries` | ＋ `comparative-numerical-distributions` | ＋ `distribution-comparison-interpretation` |
| `S-ID.A.4-fit-normal-model` — Fit a normal model to data. | `Area.ArithmeticMean`, `Area.DataStandardDeviation`, `Area.NormalDistribution`, `Area.ParameterEstimation`, `Ability.ProcedureExecution`. | Give plausible numerical observations with units and ask for the center and positive scale of the fitted normal distribution. Trace both parameters to the data mean and standard deviation. | `normal-model-estimation` | ＋ `normal-distribution-models` | ＋ `normal-parameter-fitting` |
| `S-ID.A.4-assess-normal-model` — Judge whether a normal model is appropriate. | `Area.EmpiricalDistributionShape`, `Area.NormalDistribution`, `Ability.ProcedureApplicability`. | Contrast roughly symmetric unimodal data with substantially skewed or clearly multimodal examples. Require a judgment supported by visible shape and context. | `normal-model-estimation` | ＋ `normal-distribution-models` | ＋ `normal-model-applicability` |
| `S-ID.A.4-estimate-normal-percentages` — Use normal-curve areas to estimate population percentages. | `Area.NormalDistribution`, `Area.CumulativeDistributionFunction`, `Area.PercentageEquivalence`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation`. Apply one group from (`Scope.NumericalCalculator`) or (`Scope.Spreadsheet`) or (`Scope.DataTable`) | Show a fitted mean and positive standard deviation, a threshold or interval, and a calculator input, spreadsheet formula or cumulative lookup table. Ask for the area and its corresponding percentage in the named population. Include tails and intervals with a stated rounding convention. | `normal-model-estimation` | ＋ `normal-distribution-models` | ＋ `normal-area-percentages` |
| `S-ID.B.5-interpret-two-way-relative-frequencies` — Interpret joint, marginal and conditional relative frequencies. | `Area.FrequencyDistribution`, `Area.ConditionalRelativeFrequency`, `Scope.TwoWayTable`, `Ability.ResultInterpretation`. | Using one labeled two-way table of counts, explain a joint share, a marginal share and a within-group share. State the event, reference group and denominator for each, and keep row and column conditioning distinct. | `two-way-relative-frequency-interpretation` | △ `bivariate-categorical-data` | ＋ `two-way-relative-frequency-interpretation` |
| `S-ID.B.6a-choose-function-family` — Choose a model family from the data and context. | `Area.RegressionModel`, `Area.QualitativeBivariateAssociation`, `Area.AffineExpressionDependence`, `Area.ExponentialExpressionDependence`, `Ability.ProcedureApplicability`, `Area.PointPlotting`, `Scope.ScatterPlot`, `Ability.VisualArticulation`, `Ability.Interpretation`. | Plot paired observations, describe their pattern and choose between additive change and multiplicative change in context. Ask what supports the choice, allowing a poor-fit judgment when warranted. | `bivariate-function-fitting` | ＋ `bivariate-fitted-functions` | ＋ `scatter-plot-function-selection` |
| `S-ID.B.6a-fit-function-to-data` — Fit a function in a given or selected family. | `Area.RegressionModel`, `Area.ParameterEstimation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`. Apply one group from (`Area.AffineExpressionDependence`) or (`Area.ExponentialExpressionDependence`) | Give paired data and a model family. Require a fitted equation with data-based parameter values and enough evidence to reproduce a reasonable estimate under the stated method. | `bivariate-function-fitting` | ＋ `bivariate-fitted-functions` | ＋ `fit-function-to-data` |
| `S-ID.B.6a-solve-with-fitted-function` — Use a fitted function to solve a problem in context. | `Area.RegressionModel`, `Area.Equation`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation`. Apply one group from (`Area.AffineExpressionDependence`) or (`Area.ExponentialExpressionDependence`) | Show observed pairs, units and a fitted equation. Ask the learner to solve for a modeled quantity and explain what the resulting estimate means for the situation and observed range. | `bivariate-function-fitting` | ＋ `bivariate-fitted-functions` | ＋ `fitted-function-context-problem` |
| `S-ID.B.6b-assess-fit-with-residual-plot` — Assess a fitted function by plotting and analyzing its residuals. | `Area.RegressionModel`, `Area.RegressionResidual`, `Area.PointPlotting`, `Ability.VisualArticulation`, `Ability.Evaluation`. | For measured and predicted values at the same inputs, plot signed residuals against input on separate axes with a visible zero reference. Use pattern, magnitude and context to judge fit. Include curvature as well as a structureless band about zero. | `residual-plot-fit-assessment` | △ `bivariate-residual-assessment` | ＋ `residual-plot-fit-assessment` |
| `S-ID.B.6c-fit-linear-function` — Fit a linear function to a scatter plot with a linear trend. | `Area.RegressionModel`, `Area.AffineExpressionDependence`, `Area.ParameterEstimation`, `Scope.ScatterPlot`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`. | Show labeled axes and a scattered, approximately linear cloud. Require an estimated slope and intercept and the resulting function. A justified graphical fit and an explicitly specified regression calculation can both produce valid examples. | `bivariate-function-fitting` | ＋ `bivariate-fitted-functions` | ＋ `scatter-plot-linear-function-fit` |
| `S-ID.C.8-compute-correlation-coefficient` — Compute Pearson’s correlation coefficient using technology. | `Area.RegressionModel`, `Area.AffineExpressionDependence`, `Area.PearsonCorrelation`, `Ability.ProcedureExecution`. Apply one group from (`Scope.NumericalCalculator`) or (`Scope.Spreadsheet`) or (`Scope.StatisticalTool`) | Provide paired observations with nonzero variance on both axes, a fitted line and an appropriate calculator entry, spreadsheet range/formula or statistics-software command. Ask for the signed coefficient and a stated precision. | `pearson-correlation` | ＋ `bivariate-linear-correlation` | ＋ `technology-correlation-computation` |
| `S-ID.C.8-interpret-correlation-coefficient` — Interpret the correlation coefficient of a linear fit. | `Area.RegressionModel`, `Area.AffineExpressionDependence`, `Area.PearsonCorrelation`, `Ability.ResultInterpretation`. | Give a signed numerical coefficient with the fitted line and data context. Require the direction and strength of the linear association, including weak linear correlation in the presence of a curved pattern. | `pearson-correlation` | ＋ `bivariate-linear-correlation` | ＋ `linear-correlation-interpretation` |
| `S-ID.C.9-distinguish-correlation-causation` — Distinguish a claim about association from a causal claim. | `Area.AssociationAndCausation`, `Ability.ConceptClassification`. | Pair a reported association with a description of how data were collected. Ask which claim the design supports and why, with plausible common causes or randomized assignment made explicit where relevant. | `association-and-causation` | ＋ `association-causation-studies` | ＋ `correlation-causation-classification` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 4 | 6 |
| `implementationTodos` | 14 | 22 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 3 declarations owned by S-ID | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Comparing distributions.** The pinned `edugraph-ts` 0.39.0 defines `Area.DataStandardDeviation` as a descriptive statistic on finite numerical data. For symmetric, reasonably outlier-free data, compare mean and standard deviation. For skewed data or influential extremes, compare median and interquartile range. These are paired choices. Use a stated convention for quartiles and for the data variance divisor. The Grade 6 mean absolute deviation task addresses a different statistic.
2. **Relative-frequency denominators.** `Area.FrequencyDistribution` includes joint and marginal counts. Alongside `Area.ConditionalRelativeFrequency`, a table can expose the whole-collection base for joint and marginal shares and the subgroup denominator for conditional shares. The interpretation competency asks for every denominator. The association competency asks what a comparison of subgroup rates implies about a relationship.
3. **Normal percentages and linear correlation.** Normal parameters, cumulative probabilities, proportions as percentages, empirical standard deviation, and Pearson correlation all have eligible labels. Screenshots of usable tool inputs or a lookup table with a worked selection can show how to obtain each result. A scatter plot by itself only shows qualitative association. Tasks on `Area.PearsonCorrelation` need a numerical coefficient computed from or related back to the paired observations, and tasks on `Area.AssociationAndCausation` need evidence about study design.
4. **Model families and residuals.** The linear and exponential choices reflect the source’s emphasis. Fitting asks for a data-based rule, while choosing a family uses pattern and contextual assumptions, and using a fitted rule asks for a contextual solution. A residual diagram places each signed error at its input above or below a zero line. `Area.PointPlotting` together with `Area.RegressionResidual` captures the construction without requiring a new descriptor. The source allows reasonable informal fits. Reserve `Area.LeastSquaresFit` for tasks that specifically minimize squared residuals. All proposed target labels passed the pinned library’s eligibility check.

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| S-ID.A.1, numerical displays | `Area.FrequencyDistribution` or `Area.Quartile` and `Area.Median` | `numerical-data` | Frequencies agree with the observations and interval boundaries. The stated quartile convention gives the box limits and median. |
| S-ID.A.1, numerical displays | `Scope.LinePlot`, `Scope.Histogram` or `Scope.BoxPlot`, with `Ability.VisualArticulation` | `numerical-distribution-plot` | Construct the specified visual representation on a labeled numerical axis. |
| S-ID.A.1, measurement dot plots | `Area.FrequencyDistribution`, `Scope.LinePlot`, `Ability.VisualArticulation` | `measurement-line-plot` | Using the measurements from `measurement-data`, place a mark for each observation and stack repeated measurements on the same tick. This view provides the frequency-display capability. |
| S-ID.A.2 | `Area.EmpiricalDistributionShape`, `Area.ArithmeticMean`, `Area.DataStandardDeviation`, `Area.Median`, `Area.InterquartileRange` | `comparative-numerical-distributions` | Raw data or exact summaries for distinct comparable groups expose the measured shapes and center/spread pairs. |
| S-ID.A.2 | `Ability.ProcedureApplicability`, `Ability.ResultInterpretation` | `distribution-summary-comparison` | Choose the summaries using shape, then explain which group is more central or more dispersed and by how much in the measurement units. |
| S-ID.A.3 | `Area.EmpiricalDistributionShape`, `Area.StatisticalOutlier`, `Area.ArithmeticMean`, `Area.DataStandardDeviation`, `Area.Median`, `Area.InterquartileRange` | `comparative-numerical-distributions` | Comparable distributions and their summaries expose a potentially influential observation and the changes in those summaries. |
| S-ID.A.3 | `Ability.ResultInterpretation` | `distribution-comparison-interpretation` | Explain the comparison in context and the sensitivity of the comparison to the extreme observation. |
| S-ID.A.4, fit | `Area.ArithmeticMean`, `Area.DataStandardDeviation`, `Area.NormalDistribution`, `Area.ParameterEstimation` | `normal-distribution-models` | The observations and summaries determine the center and scale parameters of a named normal family. |
| S-ID.A.4, fit | `Ability.ProcedureExecution` | `normal-parameter-fitting` | Write the fitted normal model and show how the data give its parameters. |
| S-ID.A.4, check | `Area.EmpiricalDistributionShape`, `Area.NormalDistribution` | `normal-distribution-models` | Distribution shapes include credible and implausible candidates for the normal family. |
| S-ID.A.4, check | `Ability.ProcedureApplicability` | `normal-model-applicability` | Judge whether the observed shape makes the normal procedure reasonable. |
| S-ID.A.4, area | `Area.NormalDistribution`, `Area.CumulativeDistributionFunction`, `Area.PercentageEquivalence` | `normal-distribution-models` | A positive normal scale, interval endpoints, reference cumulative values and the probability-to-percent conversion are numerically consistent. |
| S-ID.A.4, area | `Ability.ProcedureExecution`, `Ability.ResultInterpretation`, `Scope.NumericalCalculator`, `Scope.Spreadsheet`, `Scope.DataTable` | `normal-area-percentages` | Show functional calculator inputs, spreadsheet cell arguments or table entries, as selected. Ask for the area and the interpretation of its percentage in the population. |
| S-ID.B.5, count | `Area.FrequencyDistribution` | `bivariate-categorical-data` | Each paired record contributes to one joint count and to its margins. |
| S-ID.B.5, count | `Scope.TwoWayTable`, `Ability.VisualArticulation` | `two-way-table-construction` | Construct a labeled count table and complete its totals. |
| S-ID.B.5, relative | `Area.FrequencyDistribution`, `Area.ConditionalRelativeFrequency` | `bivariate-categorical-data` | The joint counts, margins and nonzero reference totals determine the whole-table and conditional shares. |
| S-ID.B.5, relative | `Scope.TwoWayTable`, `Ability.ResultInterpretation` | `two-way-relative-frequency-interpretation` | Explain who each displayed or derived proportion describes, with a meaningful numerator and reference group. |
| S-ID.B.5, assoc | `Area.ConditionalRelativeFrequency`, `Area.ContingencyAssociation` | `bivariate-categorical-data` | The paired counts give within-group proportions whose equality or difference is checked. |
| S-ID.B.5, assoc | `Scope.TwoWayTable`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | `conditional-association-interpretation` | Use the displayed counts to compute within-group rates and interpret their comparison as evidence about association. |
| S-ID.B.6a, select | `Area.RegressionModel`, `Area.QualitativeBivariateAssociation`, `Area.AffineExpressionDependence`, `Area.ExponentialExpressionDependence` | `bivariate-fitted-functions` | Observed pairs and competing affine and exponential models expose additive or multiplicative change in the stated situation. |
| S-ID.B.6a, select | `Ability.ProcedureApplicability`, `Area.PointPlotting`, `Scope.ScatterPlot`, `Ability.VisualArticulation`, `Ability.Interpretation` | `scatter-plot-function-selection` | Plot the points, describe direction and form, then judge the applicability of the candidate models using the context. |
| S-ID.B.6a, fit | `Area.RegressionModel`, `Area.ParameterEstimation`, `Area.AffineExpressionDependence`, `Area.ExponentialExpressionDependence` | `bivariate-fitted-functions` | Paired measurements and a model family determine parameter estimates under the stated fitting method. |
| S-ID.B.6a, fit | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution` | `fit-function-to-data` | Give a symbolic fitted function with parameter estimates justified by the data. |
| S-ID.B.6a, solve | `Area.RegressionModel`, `Area.Equation`, `Area.AffineExpressionDependence`, `Area.ExponentialExpressionDependence` | `bivariate-fitted-functions` | A fitted relation and a contextual unknown define a solvable equation and a value in the stated domain. |
| S-ID.B.6a, solve | `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | `fitted-function-context-problem` | Solve with the supplied symbolic function and explain the predicted quantity in context. |
| S-ID.B.6b | `Area.RegressionModel`, `Area.RegressionResidual` | `bivariate-residual-assessment` | Measured and fitted responses at each input determine signed residuals. |
| S-ID.B.6b | `Area.PointPlotting`, `Ability.VisualArticulation`, `Ability.Evaluation` | `residual-plot-fit-assessment` | Construct the residual plot, then judge fit from its pattern around zero. |
| S-ID.B.6c | `Area.RegressionModel`, `Area.AffineExpressionDependence`, `Area.ParameterEstimation` | `bivariate-fitted-functions` | A roughly linear scattered dataset supports a numerical estimate of slope and intercept. |
| S-ID.B.6c | `Scope.ScatterPlot`, `Scope.SymbolicAlgebraicRepresentation`, `Ability.ProcedureExecution` | `scatter-plot-linear-function-fit` | Use the scatter plot to estimate parameters and write the resulting affine rule. |
| S-ID.C.7 | `Area.RegressionModel`, `Area.AffineExpressionDependence`, `Area.AverageRateOfChange`, `Area.ConstantTerm` | `bivariate-measurements` | Labeled input/output measurements, a linear fit, its per-unit response and its value at zero are exposed. |
| S-ID.C.7 | `Scope.SymbolicAlgebraicRepresentation`, `Ability.Interpretation` | `bivariate-parameter-interpretation` | Interpret both parameters of the symbolic model, with units and an extrapolation qualification if appropriate. |
| S-ID.C.8, compute | `Area.RegressionModel`, `Area.AffineExpressionDependence`, `Area.PearsonCorrelation` | `bivariate-linear-correlation` | Complete paired measurements and a linear fit support a reproducible signed Pearson coefficient with positive variation on both axes. |
| S-ID.C.8, compute | `Ability.ProcedureExecution`, `Scope.NumericalCalculator`, `Scope.Spreadsheet`, `Scope.StatisticalTool` | `technology-correlation-computation` | Enter the paired ranges or summary inputs into the selected tool and compute the signed result. |
| S-ID.C.8, interpret | `Area.RegressionModel`, `Area.AffineExpressionDependence`, `Area.PearsonCorrelation` | `bivariate-linear-correlation` | An affine fit and its observations have a specified numerical correlation. |
| S-ID.C.8, interpret | `Ability.ResultInterpretation` | `linear-correlation-interpretation` | Explain what the signed coefficient means for direction and strength of the linear association in context. |
| S-ID.C.9 | `Area.AssociationAndCausation` | `association-causation-studies` | The named design, an association and any confounder or random assignment support a checkable conclusion. |
| S-ID.C.9 | `Ability.ConceptClassification` | `correlation-causation-classification` | Classify candidate claims and explain which kind of inference the evidence supports. |

Where the disposition table specifies alternatives, the ownership rows cover the applicable labels for each choice. Each named view owns the Abilities it elicits. Observation records and mathematical parameters are generator responsibilities. A separate leaf view represents each different learner action.

#### Expected Active Matches

- `S-ID.A.1` uses `numerical-data#numerical-distribution-plot` for all display types. Its dot-plot permutation also uses `measurement-data#measurement-line-plot`.
- `S-ID.B.5` uses `bivariate-categorical-data#two-way-table-construction` for count tables and `bivariate-categorical-data#conditional-association-interpretation` for comparing category proportions.
- `S-ID.C.7` uses `bivariate-measurements#bivariate-parameter-interpretation` for the contextual meaning of both parameters.

The production-normalized matching diff should show **zero added and zero removed active pairs** attributable to S-ID. Existing Grade 6 and Grade 8 definitions precede this file and already supply each active permutation. A read-only probe of the proposed conjunctions against the production catalogs confirmed the paths above and returned an empty set of pairs for every implementation permutation. Implementation TODOs should acquire a genuine production path only when the corresponding package is delivered.

#### Matching-Diff Review

1. Inspect both dot-plot paths. The measurement view constructs a frequency display from a list of measurements. Histograms and box plots should reach only the numerical-distribution view.
2. Check that the existing two-way interpretation view, which explains a joint cell and a margin using the grand total, cannot stand in for explaining conditional shares. The association view computes conditional shares and interprets their difference. Neither current leaf elicits all three denominator explanations.
3. Check that the Grade 8 fitted-line-by-eye exercise, which asks for a drawn line, does not claim the high-school task that asks for a fitted function with numerical parameter values. Likewise, vertical gaps drawn on the original response plot do not produce a plot of signed residuals against input.
4. The existing linear prediction view asks for numerical substitution and reports a predicted value. Verify that a complete S-ID.B.6a contextual solution also elicits the interpretation of the resulting estimate across the requested model families. The linear-parameter view already renders the evidence for S-ID.C.7.
5. Existing one-group statistical summaries and samples used for population inference should not become matches for the descriptive comparison of distributions. Correlation computation needs visible tool input and numeric data. Qualitative scatter-plot descriptions alone cannot realize it.

#### Distinctness Review

- Check the intentional Grade 6 and Grade 8 equivalences listed above against their full descriptions. `S-ID.B.5-construct-two-way-frequency-table` is contained within `8.SP.A.4-construct-two-way-table`, whose separate relative-frequency construction variant goes beyond the high-school count-table construction definition. No full-definition equivalence applies to the Grade 8 pair.
- The coordinated S-CP plan owns the cross-file declaration between `S-CP.A.4-construct-two-way-frequency-table` and `S-ID.B.5-construct-two-way-frequency-table`. Both turn records with paired categorical attributes into joint counts and margins. S-CP’s sample-space interpretations and S-ID’s relative-frequency interpretation and association tasks stay in their respective definitions.
- S-ID.B.6c’s fitted linear function from a scatter plot is adjacent to the linear variant of S-ID.B.6a’s fitting builder. S-ID.B.6a also accepts data presented numerically and emphasizes exponential as well as linear functions. These definitions differ in domain and representation.
- Review neighboring A.2/A.3 comparison targets, B.5 denominator versus association targets, and C.8 computation versus interpretation targets. They differ in required decisions or evidence. Verify these predictions against `target-distinctness.md` in Pass 2.

## Open Questions

None.
