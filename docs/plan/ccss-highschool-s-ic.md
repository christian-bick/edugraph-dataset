# CCSS High School S-IC Target-Spec Plan

## Source Scope

The high-school S-IC domain in `public/coverage/ccss-tree.json` covers random processes and the conclusions supported by surveys, experiments and observational studies. The proposed source file is `src/spec/ccss/highschool-s-ic.ts`.

| Leaf | Source quotation |
|---|---|
| `S-IC.A.1` | “Understand statistics as a process for making inferences about population parameters based on a random sample from that population.” |
| `S-IC.A.2` | “Decide if a specified model is consistent with results from a given data-generating process, e.g., using simulation. For example, a model says a spinning coin falls heads up with probability 0.5. Would a result of 5 tails in a row cause you to question the model?” |
| `S-IC.B.3` | “Recognize the purposes of and differences among sample surveys, experiments, and observational studies; explain how randomization relates to each.” |
| `S-IC.B.4` | “Use data from a sample survey to estimate a population mean or proportion; develop a margin of error through the use of simulation models for random sampling.” |
| `S-IC.B.5` | “Use data from a randomized experiment to compare two treatments; use simulations to decide if differences between parameters are significant.” |
| `S-IC.B.6` | “Evaluate reports based on data.” |

## Proposed Disposition

### Proposed Active Targets

None.

### Proposed Beyond-Scope Entries

None.

### Proposed Intentional Equivalences

None.

### Proposed Ontology TODOs

| Leaf / competency | Ontology package | Missing ontology distinction / proposal |
|---|---|---|
| `S-IC.B.3` Recognize the purposes and distinguishing features of sample surveys, experiments and observational studies. | `statistical-study-design-types` | Propose **Area.SampleSurvey** for collecting answers to survey questions from selected population members, and **Area.InterventionalStudy** for a study in which investigators impose one or more treatments. Place the concepts within **Area.StudyDesign** alongside **Area.ObservationalStudy** and make **Area.RandomizedExperiment** a specialization of the proposed intervention concept. A learner should be able to identify a purposive intervention even when treatment allocation is deterministic, and recognize a survey as a data-collection method even when its respondents form a convenience sample. |

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand, and ＋ means new. New module ids are provisional. Each row gives the exact planned prefix. Labels before “vary” form one `addLabels` group. Each following alternative forms one group in `applyLabelVariants`.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `S-IC.A.1-explain-random-sample-inference` | `Area.SampleStatistic`, `Area.PopulationParameter`, `Ability.ProcedureUnderstanding`. Vary [`Area.SimpleRandomSampling`] or [`Area.StratifiedSampling`]. | Show a named population, a random selection procedure and the resulting statistic. For the stratified design, show stratum sizes, random sampling within each stratum and the estimate combined using population shares. Ask how the statistic informs the unknown population parameter and why another draw might change the conclusion. | `survey-parameter-inference` | △ `sample-parameter-estimates` | ＋ `sample-inference-explanation` |
| `S-IC.A.2-assess-generating-model` | `Area.ProbabilityModel`, `Area.SamplingDistribution`, `Ability.HypothesisValidation`. Vary [`Scope.ComputedEvidence`] or [`Area.SamplingSimulation`, `Scope.SimulationEvidence`]. | Give the model, observation protocol, outcome statistic and observed value. Supply exact model frequencies/probabilities or a record of replicated runs using the same sample size and protocol. Ask whether results at least this unusual give reason to question the model. | `model-consistency-with-reference` | ＋ `model-reference-outcomes` | ＋ `model-consistency-judgment` |
| `S-IC.B.3-explain-study-randomization` | `Area.SamplingDesign`, `Area.RandomizedExperiment`, `Area.ObservationalStudy`, `Ability.ProcedureUnderstanding` | Show who enters each study, how each person was selected, who assigns any treatment, and the intended conclusion. Ask how random selection supports generalization in a survey or observational study and how random assignment supports a treatment comparison. Include observational units with no assigned exposure and distinguish recruitment from allocation within the experiment. | `study-randomization` | ＋ `study-design-cases` | ＋ `study-randomization-explanation` |
| `S-IC.B.4-estimate-survey-parameter` | `Area.ParameterEstimation`, `Scope.ObservedDataEvidence`, `Ability.InductiveReasoning`. Vary [`Area.ArithmeticMean`] or [`Area.RelativeFrequency`]. | Give a named population, an appropriate sample selection rule, the actual survey question, and the sampled members’ numerical or yes/no responses. Ask for the estimated population mean with units or the estimated population proportion with its denominator identified. | `survey-parameter-inference` | △ `sample-parameter-estimates` | △ `sample-population-inference` |
| `S-IC.B.4-develop-simulated-margin-of-error` | `Area.SamplingSimulation`, `Area.MarginOfError`, `Scope.SimulationEvidence`, `Ability.ProcedureExecution`. Vary [`Area.ArithmeticMean`] or [`Area.RelativeFrequency`]. | State a random sampling model, the sample size, its modeled mean or proportion, the survey estimate, and a desired coverage fraction. Use replicated estimates to find the smallest radius covering at least the stated fraction of absolute estimation errors. Apply that radius to the survey estimate and state the model assumptions for using it. | `sampling-margin-of-error` | ＋ `sampling-error-simulations` | ＋ `simulated-margin-construction` |
| `S-IC.B.5-compare-randomized-treatments` | `Area.RandomizedExperiment`, `Area.Difference`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation`. Vary [`Area.ArithmeticMean`] or [`Area.RelativeFrequency`]. | Show random assignment, the treatment labels and group outcomes. Ask for a signed difference in means or success proportions and its meaning for the participating groups, including the direction and units. | `randomized-treatment-comparison` | ＋ `randomized-treatment-outcomes` | ＋ `treatment-outcome-comparison` |
| `S-IC.B.5-assess-randomized-treatment-significance` | `Area.RandomizedExperiment`, `Area.RandomizationTest`, `Scope.SimulationEvidence`, `Ability.HypothesisValidation` | Give the original allocation rule, the observed group difference and a simulated reference distribution under a specified no-effect claim. Show which tail or tails the question uses and the decision criterion. Ask whether the observed difference is significant and request the simulated tail evidence. | `randomized-treatment-comparison` | ＋ `randomized-treatment-outcomes` | ＋ `treatment-randomization-test` |
| `S-IC.B.6-evaluate-data-report` | `Scope.ObservedDataEvidence`, `Ability.PlausibilityEvaluation`. Vary [`Area.SamplingDesign`], [`Area.AssociationAndCausation`] or [`Area.MarginOfError`]. | Supply a short attributed report, the relevant study design or interval, and its data. Ask whether its claim is warranted and which evidence supports that judgment. Vary population generalizations, causal claims and the precision claimed for an estimate. Include warranted as well as overreaching claims. | `statistical-report-evaluation` | ＋ `statistical-report-evidence` | ＋ `statistical-report-critique` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 8 | 15 |
| `ontologyTodos` | 1 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Study purpose and randomization are independently assessable.** For the design-identification competency, the pinned ontology's eligible `Area.SamplingDesign` describes who enters a study. The proposed survey concept captures how investigators gather responses. The intervention concept covers assigned exposures with either random or systematic allocation. A survey can itself be observational. Use purpose, who answered and who assigned exposures to justify the features that apply. For the randomization competency the methods can already be named in the prompt, letting the learner explain what was randomized and what conclusion that choice supports.
2. **The survey has different roles in design identification and point estimation.** In B.4 the learner receives an identified survey and uses its responses as observations. The estimated parameter, observed data, quantity and learner action can all be labeled with the pinned vocabulary. A survey question with recorded responses supplies the provenance. In B.3 the learner must recognize the survey method itself. `Area.StudyDesign` and `Area.StatisticalInference` are organizational in `edugraph-ts` 0.39.0.
3. **A model judgment depends on what could have occurred under the model.** In the coin example, specify whether the comparison is directional (as many tails) or symmetric (either extreme), and whether the run was fixed in advance. Exact probabilities and simulated run summaries are alternative evidence for the same decision. Formal hypothesis-test notation is unnecessary. For B.5 the treatment-label reallocations must follow the actual assignment design under the null. The conclusion should identify what an unusual assignment result implies under the model.
4. **Each competency admits static evidence.** Sample selection rules, treatment assignments, responses and simulated outcomes can appear in the question. Learners can compare them, calculate from them or explain what their conclusions permit without collecting live observations.

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| Explain sample inference | `Area.SampleStatistic`, `Area.PopulationParameter` and `Area.SimpleRandomSampling` or `Area.StratifiedSampling` | `sample-parameter-estimates` | Show a random draw from the whole frame or random draws from disjoint strata, a statistic calculated from those responses and the characteristic of the whole population. For unequal stratum sampling fractions, show the population-share weighting of the stratum estimates. Scope the generator's currently invariant simple-random-sampling label to its applicable profile. |
| Explain sample inference | `Ability.ProcedureUnderstanding` | `sample-inference-explanation` | The learner explains how the random selection, statistic, unknown parameter and uncertainty fit together. |
| Assess generating model | `Area.ProbabilityModel`, `Area.SamplingDistribution` and simulated branch `Area.SamplingSimulation` | `model-reference-outcomes` | Model probabilities, statistic over repeated runs, sample size and an exact or simulated reference distribution tied to the protocol. |
| Assess generating model | `Scope.ComputedEvidence` or `Scope.SimulationEvidence`, and `Ability.HypothesisValidation` | `model-consistency-judgment` | Display exact probability work or simulation counts, then require a judgment supported by the frequency of results as extreme as the observation. |
| Explain study randomization | `Area.SamplingDesign`, `Area.RandomizedExperiment`, `Area.ObservationalStudy` | `study-design-cases` | Named study subjects, sampling frames or recruitment procedures, treatment assignment for the experiment and naturally occurring exposures for the observational study. |
| Explain study randomization | `Ability.ProcedureUnderstanding` | `study-randomization-explanation` | An explanation distinguishes random selection from random assignment and relates each to permissible conclusions. |
| Estimate survey parameter | `Area.ParameterEstimation` and `Area.ArithmeticMean` or `Area.RelativeFrequency` | `sample-parameter-estimates` | Numerical or categorical respondent values, a target population and the corresponding mean or fraction. Extend the schema to select the requested quantity. |
| Estimate survey parameter | `Scope.ObservedDataEvidence`, `Ability.InductiveReasoning` | `sample-population-inference` | The question identifies all entries as survey responses, asks for a population estimate, and the answer makes the tentative generalization in context. |
| Develop margin of error | `Area.SamplingSimulation`, `Area.MarginOfError` and `Area.ArithmeticMean` or `Area.RelativeFrequency` | `sampling-error-simulations` | Replicated sample means or proportions, their deviations from the model parameter and the requested empirical coverage. |
| Develop margin of error | `Scope.SimulationEvidence`, `Ability.ProcedureExecution` | `simulated-margin-construction` | The learner derives a radius from the simulated errors at the specified coverage and applies it in the survey's units. |
| Compare randomized treatments | `Area.RandomizedExperiment`, `Area.Difference` and `Area.ArithmeticMean` or `Area.RelativeFrequency` | `randomized-treatment-outcomes` | Assignment mechanism, group outcomes and an oriented difference of summaries. |
| Compare randomized treatments | `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | `treatment-outcome-comparison` | Compute the contrast in the stated direction and explain its size and meaning in this experiment. |
| Test randomized treatments | `Area.RandomizedExperiment`, `Area.RandomizationTest` | `randomized-treatment-outcomes` | The trial allocation and a null reference distribution generated by legitimate reassignments of treatment labels and recomputation of the contrast. |
| Test randomized treatments | `Scope.SimulationEvidence`, `Ability.HypothesisValidation` | `treatment-randomization-test` | Decide significance using the observed contrast, simulated tails and stated criterion. |
| Evaluate report | `Area.SamplingDesign`, `Area.AssociationAndCausation` or `Area.MarginOfError` | `statistical-report-evidence` | Supply the sampling frame and selection rule, exposure and design, or interval-generating procedure and margin, as appropriate to the report. |
| Evaluate report | `Scope.ObservedDataEvidence`, `Ability.PlausibilityEvaluation` | `statistical-report-critique` | Present observed results with the quoted report claim and ask the learner to justify or qualify it. |

#### Expected Active Matches

None. In Pass 1 the production matcher (`matchTargets`) returned an empty set of generator/view pairs for every implementation permutation in the table when run against the full generator and view catalogs. The active-pair inventory should have no additions or removals in Pass 2. Each implementation TODO should acquire a genuine production match when its package supplies the reviewed evidence.

#### Matching-Diff Review

1. `sample-parameter-estimates#sample-population-inference` already asks for a population estimate. Today its generator declares parameter estimation and simple random sampling, and its view declares inductive reasoning. Its selection of mean or proportion is internal. The minutes table also permits direct observation of elapsed time. The survey variant needs positive quantity capabilities and visible response provenance for either quantity. The explanatory inference task needs its own view.
2. `chance-process#probability-model-agreement` compares a predicted event probability with a separate run's empirical proportion. Here the reference concerns the sampling behavior of the observed statistic. In Pass 2 confirm that the Grade 7 pair cannot match the new reference-distribution targets.
3. `population-samples#repeated-sample-estimates` describes the observed range of repeated estimates. The proposed margin requires a model-based radius for a specified coverage. `comparative-samples#comparative-population-inference` samples separate populations. The treatment tasks require assigned groups and, for significance, reassignments under the null.
4. The report critique must display a report claim and evidence allowing an independent judgment. Merely reading the estimate, restating the claim or deciding the outcome of an experiment does not complete this task.

#### Distinctness Review

- Compare A.1 with `7.SP.A.1-explain-sample-to-population-inference`, which allows a sample with unknown selection, and with `7.SP.A.1-explain-random-sampling`, which asks why a random draw may be unbalanced. A.1 asks how the sample statistic informs a population parameter.
- Compare B.4 with `7.SP.A.2-infer-population-characteristic`. A random sample of survey responses can exercise both. A random set of directly measured values meets the Grade 7 task but lacks the specified survey source. B.4's simulated margin and the Grade 7 repeated-estimate range also require different calculations.
- B.5's numerical contrast is an input to its significance decision. B.6 asks the learner to evaluate someone else's report, which can include a justified limitation or an unsupported generalization. These actions have distinct leaf views. Review `target-distinctness.md` after translation to confirm these predictions.

## Open Questions

None.
