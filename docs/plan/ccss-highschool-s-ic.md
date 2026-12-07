# CCSS High School S-IC Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 12 of its suggested order.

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

| Prefix / competency | Builder dimensions (permutations) | Required artifact evidence | Expected production matches |
|---|---|---|---|
| `S-IC.B.4-estimate-survey-parameter` — Estimate a population mean or proportion from sample survey data. | `addLabels([Area.ParameterEstimation, Area.SimpleRandomSampling, Ability.InductiveReasoning])` (1) | Give a named population, a simple random sample of its members and their numerical or yes/no responses. Ask for the population mean or proportion that the sample supports and state the conclusion as tentative. | `sample-parameter-estimates#sample-population-inference` |

### Proposed Beyond-Scope Entries

None.

### Proposed Intentional Equivalences

| Definition pair | Reason |
|---|---|
| `S-IC.B.4-estimate-survey-parameter` ↔ `7.SP.A.2-infer-population-characteristic` | Each uses the responses of a simple random sample to estimate a population mean or proportion and states the estimate as a tentative conclusion about the population (C3). The live pair already draws either quantity. Developing a margin of error by simulation remains a separate S-IC definition. The Grade 7 range of repeated estimates remains a separate Grade 7 definition. |

### Proposed Ontology TODOs

None.

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand, and ＋ means new. New module ids are provisional. Each row gives the exact planned prefix. Labels before “vary” form one `addLabels` group. Each following alternative forms one group in `applyLabelVariants`. `study-design-cases` and `study-case-classification` are introduced by S-ID.C.9 in the [S-ID plan](ccss-highschool-s-id.md), which lands one step earlier, so this plan lists them as △. The S-IC.B.6 row also lists `sampling-error-simulations` as △, because the `sampling-margin-of-error` package of this plan introduces it.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `S-IC.A.1-explain-random-sample-inference` | `Area.SampleStatistic`, `Area.PopulationParameter`, `Area.SimpleRandomSampling`, `Ability.ProcedureUnderstanding` | Show a named population, a random selection procedure and the resulting statistic. Ask how the statistic informs the unknown population parameter and why another draw might change the conclusion. | `random-sample-inference` | △ `sample-parameter-estimates` | ＋ `sample-inference-explanation` |
| `S-IC.A.2-assess-generating-model` | `Area.ProbabilityModel`, `Area.SamplingDistribution`, `Ability.HypothesisValidation`. Vary [`Scope.ComputedEvidence`] or [`Area.SamplingSimulation`, `Scope.SimulationEvidence`]. | Give the model, observation protocol, outcome statistic and observed value. Supply exact model frequencies/probabilities or a record of replicated runs using the same sample size and protocol. Ask whether results at least this unusual give reason to question the model. | `model-consistency-with-reference` | ＋ `model-reference-outcomes` | ＋ `model-consistency-judgment` |
| `S-IC.B.3-recognize-study-types` | `Area.SamplingDesign`, `Area.RandomizedExperiment`, `Area.ObservationalStudy`, `Ability.ConceptClassification` | Describe studies of all three types: who was selected and how, whether investigators assigned a treatment, and what the study is meant to find out. Ask which is a sample survey, which an experiment and which an observational study, and which feature decides each case. | `study-design-distinctions` | △ `study-design-cases` | △ `study-case-classification` |
| `S-IC.B.3-explain-study-randomization` | `Area.SamplingDesign`, `Area.RandomizedExperiment`, `Area.ObservationalStudy`, `Ability.ProcedureUnderstanding` | Show who enters each study, how each person was selected, who assigns any treatment, and the intended conclusion. Ask how random selection supports generalization in a survey or observational study and how random assignment supports a treatment comparison. Include observational units with no assigned exposure and distinguish recruitment from allocation within the experiment. | `study-design-distinctions` | △ `study-design-cases` | ＋ `study-randomization-explanation` |
| `S-IC.B.4-develop-simulated-margin-of-error` | `Area.SamplingSimulation`, `Area.MarginOfError`, `Scope.SimulationEvidence`, `Ability.ProcedureExecution`. Vary [`Area.ArithmeticMean`] or [`Area.RelativeFrequency`]. | State a random sampling model, the sample size, its modeled mean or proportion, the survey estimate, and a desired coverage fraction. Use replicated estimates to find the smallest radius covering at least the stated fraction of absolute estimation errors. Apply that radius to the survey estimate and state the model assumptions for using it. | `sampling-margin-of-error` | ＋ `sampling-error-simulations` | ＋ `simulated-margin-construction` |
| `S-IC.B.5-compare-randomized-treatments` | `Area.RandomizedExperiment`, `Area.Difference`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation`. Vary [`Area.ArithmeticMean`] or [`Area.RelativeFrequency`]. | Show random assignment, the treatment labels and group outcomes. Ask for a signed difference in means or success proportions and its meaning for the participating groups, including the direction and units. | `randomized-treatment-comparison` | ＋ `randomized-treatment-outcomes` | ＋ `treatment-outcome-comparison` |
| `S-IC.B.5-assess-randomized-treatment-significance` | `Area.RandomizedExperiment`, `Area.RandomizationTest`, `Scope.SimulationEvidence`, `Ability.HypothesisValidation` | Give the original allocation rule, the observed group difference and a simulated reference distribution under a specified no-effect claim. Show which tail or tails the question uses and the decision criterion. Ask whether the observed difference is significant and request the simulated tail evidence. | `randomized-treatment-comparison` | ＋ `randomized-treatment-outcomes` | ＋ `treatment-randomization-test` |
| `S-IC.B.6-evaluate-data-report` | `Scope.ObservedDataEvidence`, `Ability.PlausibilityEvaluation`. Vary [`Area.SamplingDesign`], [`Area.AssociationAndCausation`] or [`Area.MarginOfError`]. | Supply a short attributed report, the relevant study design or interval, and its data. Ask whether its claim is warranted and which evidence supports that judgment. Vary population generalizations, causal claims and the precision claimed for an estimate. Include warranted as well as overreaching claims. | `statistical-report-evaluation` | △ `population-sampling-frames` for [`Area.SamplingDesign`], △ `study-design-cases` for [`Area.AssociationAndCausation`], △ `sampling-error-simulations` for [`Area.MarginOfError`] | ＋ `statistical-report-critique` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 1 | 1 |
| `implementationTodos` | 8 | 13 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 1 declaration | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **The three study types use the existing design labels.** `Area.SamplingDesign` is defined as a procedure for selecting units from a population, including the inference it supports. `Area.RandomizedExperiment` is the random assignment of treatments, and `Area.ObservationalStudy` is data collection without assigned exposures. A learner recognizes a sample survey by selection from a population for a claim about that population, an experiment by assigned treatments and an observational study by their absence. The recognition competency and the randomization competency therefore carry the same three Areas and differ in Ability. The original plan parked recognition behind a proposed `Area.SampleSurvey` and `Area.InterventionalStudy` while the randomization competency already used the three existing labels for the same study types. The source asks for no experiment without random assignment, so `Area.InterventionalStudy` goes beyond it. `Area.StudyDesign` and `Area.StatisticalInference` are organizational in `edugraph-ts` 0.39.0. Whether the ontology should name the questionnaire as a data-collection method is an open question, not a blocker.
2. **Estimating from survey data is the Grade 7 competency (C3).** `7.SP.A.2-infer-population-characteristic` already uses a simple random sample to estimate a population mean or proportion, and its production pair draws either quantity. The original plan separated B.4 with `Scope.ObservedDataEvidence` and a quantity variant. That Scope is equally true of the Grade 7 artifact and does not express a survey, and the quantity variant only exposed a choice the generator already makes. B.4’s estimate is therefore an active target with the Grade 7 labels and a declared equivalence. The simulated margin of error stays an implementation TODO.
3. **A model judgment depends on what could have occurred under the model.** In the coin example, specify whether the comparison is directional (as many tails) or symmetric (either extreme), and whether the run was fixed in advance. Exact probabilities and simulated run summaries are alternative evidence for the same decision. Formal hypothesis-test notation is unnecessary. For B.5 the treatment-label reallocations must follow the actual assignment design under the null. The conclusion should identify what an unusual assignment result implies under the model.
4. **Each competency admits static evidence.** Sample selection rules, treatment assignments, responses and simulated outcomes can appear in the question. Learners can compare them, calculate from them or explain what their conclusions permit without collecting live observations.
5. **Random sample means simple random sample in A.1.** The source says “a random sample from that population”. The original stratified variant went beyond it and would have forced the live `sample-parameter-estimates` to stop claiming `Area.SimpleRandomSampling` for some samples. The variant is dropped.
6. **Interpretation Abilities (C2).** `S-IC.B.5-compare-randomized-treatments` keeps `Ability.ResultInterpretation`: the learner explains a difference that the task computes. No S-IC row uses `Ability.Interpretation`.

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| Explain sample inference | `Area.SampleStatistic`, `Area.PopulationParameter`, `Area.SimpleRandomSampling` | `sample-parameter-estimates` | Show a random draw from the whole frame, a statistic calculated from those responses and the characteristic of the whole population. A new alternative adds the statistic and parameter claims. `Area.SimpleRandomSampling` stays an invariant label of the generator. |
| Explain sample inference | `Ability.ProcedureUnderstanding` | `sample-inference-explanation` | The learner explains how the random selection, statistic, unknown parameter and uncertainty fit together. |
| Assess generating model | `Area.ProbabilityModel`, `Area.SamplingDistribution` and simulated branch `Area.SamplingSimulation` | `model-reference-outcomes` | Model probabilities, statistic over repeated runs, sample size and an exact or simulated reference distribution tied to the protocol. |
| Assess generating model | `Scope.ComputedEvidence` or `Scope.SimulationEvidence`, and `Ability.HypothesisValidation` | `model-consistency-judgment` | Display exact probability work or simulation counts, then require a judgment supported by the frequency of results as extreme as the observation. |
| Recognize study types | `Area.SamplingDesign`, `Area.RandomizedExperiment`, `Area.ObservationalStudy` | `study-design-cases` (introduced by S-ID.C.9) | Each case states how its units were selected, whether investigators assigned a treatment at random and whether exposures occurred without assignment. A study-type profile presents all three types. |
| Recognize study types | `Ability.ConceptClassification` | `study-case-classification` (introduced by S-ID.C.9) | Sort the described studies by type and name the feature that decides each case. A study-type profile joins the claim-type profile of S-ID.C.9 (C5). |
| Explain study randomization | `Area.SamplingDesign`, `Area.RandomizedExperiment`, `Area.ObservationalStudy` | `study-design-cases` (introduced by S-ID.C.9) | Named study subjects, sampling frames or recruitment procedures, treatment assignment for the experiment and naturally occurring exposures for the observational study. |
| Explain study randomization | `Ability.ProcedureUnderstanding` | `study-randomization-explanation` | An explanation distinguishes random selection from random assignment and relates each to permissible conclusions. |
| Estimate survey parameter | `Area.ParameterEstimation`, `Area.SimpleRandomSampling` | `sample-parameter-estimates` | A named population, a simple random sample of numerical or yes/no responses and the corresponding mean or proportion. Live capability, unchanged. |
| Estimate survey parameter | `Ability.InductiveReasoning` | `sample-population-inference` | The answer gives the sample mean or proportion and makes the tentative generalization in context. Live capability, unchanged. |
| Develop margin of error | `Area.SamplingSimulation`, `Area.MarginOfError` and `Area.ArithmeticMean` or `Area.RelativeFrequency` | `sampling-error-simulations` | Replicated sample means or proportions, their deviations from the model parameter and the requested empirical coverage. |
| Develop margin of error | `Scope.SimulationEvidence`, `Ability.ProcedureExecution` | `simulated-margin-construction` | The learner derives a radius from the simulated errors at the specified coverage and applies it in the survey's units. |
| Compare randomized treatments | `Area.RandomizedExperiment`, `Area.Difference` and `Area.ArithmeticMean` or `Area.RelativeFrequency` | `randomized-treatment-outcomes` | Assignment mechanism, group outcomes and an oriented difference of summaries. |
| Compare randomized treatments | `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | `treatment-outcome-comparison` | Compute the contrast in the stated direction and explain its size and meaning in this experiment. |
| Test randomized treatments | `Area.RandomizedExperiment`, `Area.RandomizationTest` | `randomized-treatment-outcomes` | The trial allocation and a null reference distribution generated by legitimate reassignments of treatment labels and recomputation of the contrast. |
| Test randomized treatments | `Scope.SimulationEvidence`, `Ability.HypothesisValidation` | `treatment-randomization-test` | Decide significance using the observed contrast, simulated tails and stated criterion. |
| Evaluate report, population claim | `Area.SamplingDesign` | `population-sampling-frames` | Supply the sampling frame and selection rule behind a report’s generalization. A report alternative reuses the live frame payload of `7.SP.A.1-judge-representativeness`. Its invariant `Area.SamplingBias` and `Area.StatisticalPopulation` stay truthful for these samples. |
| Evaluate report, causal claim | `Area.AssociationAndCausation` | `study-design-cases` (introduced by S-ID.C.9) | Supply the exposure, the design and the reported association. A report profile adds the quoted claim. |
| Evaluate report, precision claim | `Area.MarginOfError` | `sampling-error-simulations` | Supply the survey estimate, the interval-generating procedure and its margin. A report profile adds the quoted claim. |
| Evaluate report | `Scope.ObservedDataEvidence`, `Ability.PlausibilityEvaluation` | `statistical-report-critique` | Present observed results with the quoted report claim and ask the learner to justify or qualify it. One view serves the three claim kinds (C5). |

Module ownership after review: each variant of S-IC.B.6 takes its payload from the generator that already owns its Area, so the original `＋ statistical-report-evidence` is dropped. One study-narrative generator, `study-design-cases`, serves S-ID.C.9, both S-IC.B.3 competencies and the causal variant of S-IC.B.6.

#### Expected Active Matches

- `S-IC.B.4-estimate-survey-parameter` → `sample-parameter-estimates#sample-population-inference`.

The expected S-IC change in production-normalized active pairs is +0/−0. The Grade 7 definition already supplies the one active permutation. In Pass 1 the production matcher (`matchTargets`) returned an empty set of generator/view pairs for every implementation permutation of the original plan. The review added `S-IC.B.3-recognize-study-types` and reduced A.1 to one permutation, and those two label sets were not probed. Pass 2 must confirm that no implementation permutation has a genuine production path before its package supplies the reviewed evidence.

#### Matching-Diff Review

1. `sample-parameter-estimates#sample-population-inference` realizes the active B.4 estimate through its Grade 7 representative. Its generator declares parameter estimation and simple random sampling, its view declares inductive reasoning, and its selection of mean or proportion is internal. Check that the Grade 7 samples are unchanged. The explanatory inference task of A.1 needs its own view and a generator alternative for `Area.SampleStatistic` and `Area.PopulationParameter`. The generator’s invariant `Area.ParameterEstimation` is truthful for those samples as well.
2. `chance-process#probability-model-agreement` compares a predicted event probability with a separate run's empirical proportion. Here the reference concerns the sampling behavior of the observed statistic. In Pass 2 confirm that the Grade 7 pair cannot match the new reference-distribution targets.
3. `population-samples#repeated-sample-estimates` describes the observed range of repeated estimates. The proposed margin requires a model-based radius for a specified coverage. `comparative-samples#comparative-population-inference` samples separate populations. The treatment tasks require assigned groups and, for significance, reassignments under the null.
4. The report critique must display a report claim and evidence allowing an independent judgment. Merely reading the estimate, restating the claim or deciding the outcome of an experiment does not complete this task.
5. `population-sampling-frames#sample-representativeness` compares sampling designs for `7.SP.A.1-judge-representativeness`. Verify that this pair gains no S-IC.B.6 match, that `statistical-report-critique` gains no Grade 7 match, and that the report alternative leaves the Grade 7 samples unchanged.
6. `study-design-cases` feeds three leaf views across two plans. Check that the study-type profile reaches only `study-case-classification`, the randomization profile only `study-randomization-explanation`, and the report profile only `statistical-report-critique`. The two B.3 competencies share their Areas, so the Ability must be the only route to each view.

#### Distinctness Review

- Compare A.1 with `7.SP.A.1-explain-sample-to-population-inference`, which allows a sample with unknown selection, and with `7.SP.A.1-explain-random-sampling`, which asks why a random draw may be unbalanced. A.1 asks how the sample statistic informs a population parameter.
- `S-IC.B.4-estimate-survey-parameter` is declared equivalent to `7.SP.A.2-infer-population-characteristic`. B.4's simulated margin and the Grade 7 repeated-estimate range require different calculations and stay distinct.
- `S-IC.B.3-recognize-study-types` and `S-IC.B.3-explain-study-randomization` share their three Areas and differ in one Ability. Classification names the study type. Explanation relates random selection and random assignment to the conclusions they permit.
- The population-claim variant of B.6 is adjacent to `7.SP.A.1-judge-representativeness` (`Area.SamplingDesign`, `Area.SamplingBias`, `Area.StatisticalPopulation`, `Ability.ProcedureApplicability`). Grade 7 compares designs. B.6 judges a report’s claim. The causal variant of B.6 is adjacent to `S-ID.C.9-distinguish-correlation-causation`, which classifies the claim with `Ability.ConceptClassification`.
- B.5's numerical contrast is an input to its significance decision. B.6 asks the learner to evaluate someone else's report, which can include a justified limitation or an unsupported generalization. These actions have distinct leaf views. Review `target-distinctness.md` after translation to confirm these predictions.

## Open Questions

1. Should the ontology add a survey descriptor such as `Area.SampleSurvey`, so that collecting answers by questionnaire is named separately from `Area.SamplingDesign`?
