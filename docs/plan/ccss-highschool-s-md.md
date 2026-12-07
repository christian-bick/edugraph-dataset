# CCSS High School S-MD Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 12 of its suggested order.

## Source Scope

The proposed file is `src/spec/ccss/highschool-s-md.ts`. The source is High School → Statistics & Probability → S-MD in `public/coverage/ccss-tree.json`. The B.5 parent introduces probability-weighted payoffs for its two leaf standards.

| Leaf | Source quotation |
|---|---|
| `S-MD.A.1` | “Define a random variable for a quantity of interest by assigning a numerical value to each event in a sample space; graph the corresponding probability distribution using the same graphical displays as for data distributions.” |
| `S-MD.A.2` | “Calculate the expected value of a random variable; interpret it as the mean of the probability distribution.” |
| `S-MD.A.3` | “Develop a probability distribution for a random variable defined for a sample space in which theoretical probabilities can be calculated; find the expected value. For example, find the theoretical probability distribution for the number of correct answers obtained by guessing on all five questions of a multiple-choice test where each question has four choices, and find the expected grade under various grading schemes.” |
| `S-MD.A.4` | “Develop a probability distribution for a random variable defined for a sample space in which probabilities are assigned empirically; find the expected value. For example, find a current data distribution on the number of TV sets per household in the United States, and calculate the expected number of sets per household. How many TV sets would you expect to find in 100 randomly selected households?” |
| `S-MD.B.5a` | “Find the expected payoff for a game of chance. For example, find the expected winnings from a state lottery ticket or a game at a fast food restaurant.” |
| `S-MD.B.5b` | “Evaluate and compare strategies on the basis of expected values. For example, compare a high-deductible versus a low-deductible automobile insurance policy using various, but reasonable, chances of having a minor or a major accident.” |
| `S-MD.B.6` | “Use probabilities to make fair decisions (e.g., drawing by lots, using a random number generator).” |
| `S-MD.B.7` | “Analyze decisions and strategies using probability concepts (e.g., product testing, medical testing, pulling a hockey goalie at the end of a game).” |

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
| `S-MD.B.5a` — Find the expected payoff of a game of chance | `game-of-chance-payoffs` | Propose **Scope.GameOfChancePayoff** as a specialization of `Scope.ProbabilityRepresentation` for games that pair outcomes with player payoffs and their probabilities. An entry fee, when specified, makes net winnings observable. Payoffs may be points, cash or other stated units. The weighting operation is already `Area.ExpectedValue`. This is a single-category package under P6. [Game-payoff proposal #111](https://github.com/christian-bick/edugraph-ontology/issues/111) |
| `S-MD.B.7` — Analyze a decision using the probabilities of its consequences | `probability-based-decisions` | Relate each action to its possible consequences and their probabilities. Judge it against a benchmark or compare strategies under a stated objective. For example, decide which strategy gives the better chance of tying a game, accounting for the possibility of conceding under each strategy. The open P1 proposal asks how a probability Area and a reusable Ability can express this choice. [Modeling proposal #100](https://github.com/christian-bick/edugraph-ontology/issues/100) |

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand, and ＋ means new. New module names are provisional.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `S-MD.A.1-define-random-variable` — Define the numerical variable | `Area.RandomVariable`, `Area.SampleSpace`, `Ability.ConceptSpecification` | Give the quantity of interest and the possible outcomes. Ask the learner to write a rule or fill in the value for each outcome. Distinct outcomes may receive the same value. | `finite-random-variable-models` | ＋ `finite-random-variable` | ＋ `random-variable-definition` |
| `S-MD.A.1-graph-distribution` — Graph its probability distribution | `Area.ProbabilityMassFunction`, `Ability.VisualArticulation` × either `Scope.ProbabilityHistogram` or `Scope.BarGraph` | Provide the distribution or enough information to derive it. Ask the learner to draw the graph. Use probability area in a histogram or separated, labeled value categories with heights equal to their probabilities in a bar graph. Identify the variable, values and probability scale. | `finite-random-variable-models` | ＋ `finite-random-variable` | ＋ `probability-distribution-graph` |
| `S-MD.A.2-calculate-expectation` — Calculate a random variable’s expectation | `Area.ExpectedValue`, `Ability.ProcedureExecution` | Give values and probabilities, including unequal weights. Ask for the weighted mean in the units of the random variable. | `finite-random-variable-models` | ＋ `finite-random-variable` | ＋ `finite-expectation-calculation` |
| `S-MD.A.2-interpret-expectation` — Interpret expectation as the distribution mean | `Area.ExpectedValue`, `Ability.ResultInterpretation` | Ask what the supplied expectation means. The answer relates it to probability-weighted balance or the long-run average under repeated independent plays of the same model. Include a mean that no single play can attain. | `finite-random-variable-models` | ＋ `finite-random-variable` | ＋ `expectation-interpretation` |
| `S-MD.A.3-derive-theoretical-distribution` — Develop the distribution from a chance model | `Area.ProbabilityMassFunction`, `Area.ProbabilityModel`, `Scope.ComputedEvidence`, `Ability.ProcedureExecution` | Supply a trial rule, model probabilities and a numerical outcome rule. Ask for every value and its probability. Group outcomes with the same value and account for their total probability. | `finite-random-variable-models` | ＋ `finite-random-variable` | ＋ `discrete-distribution-construction` |
| `S-MD.A.3-find-theoretical-expectation` — Find the expectation under that model | `Area.ExpectedValue`, `Area.ProbabilityModel`, `Scope.ComputedEvidence`, `Ability.ProcedureExecution` | Show the scoring rule and how the model supplies the weights. Ask for the expected score, including every possible score and its modeled probability. | `finite-random-variable-models` | ＋ `finite-random-variable` | ＋ `finite-expectation-calculation` |
| `S-MD.A.4-develop-empirical-distribution` — Develop the distribution from observations | `Area.ProbabilityMassFunction`, `Area.RelativeFrequency`, `Scope.ObservedDataEvidence`, `Ability.ProcedureExecution` | Give recorded values or counts and the source of the observations. Ask the learner to turn those counts into a probability for each distinct value using the observed total. | `finite-random-variable-models` | ＋ `finite-random-variable` | ＋ `discrete-distribution-construction` |
| `S-MD.A.4-find-empirical-expectation` — Find the expected value using empirical weights | `Area.ExpectedValue`, `Area.RelativeFrequency`, `Scope.ObservedDataEvidence`, `Ability.ProcedureExecution` | Require an estimate per observation from the observed counts and the values they represent. State the empirical basis and report the mean in the original units. | `finite-random-variable-models` | ＋ `finite-random-variable` | ＋ `finite-expectation-calculation` |
| `S-MD.B.5b-compare-expected-values` — Evaluate and compare strategies by expectation | `Area.ExpectedValue`, `Area.NumericOrder`, `Ability.Evaluation` | Identify the alternatives, their payoff schedules and the outcome probabilities. Ask for a choice justified by comparing expected returns or expected costs with the correct units and direction. | `expected-value-strategy-comparison` | ＋ `decision-payoff-model` | ＋ `expected-strategy-comparison` |
| `S-MD.B.6-make-fair-decision` — Select and use a fair random procedure | `Area.DiscreteUniformDistribution`, `Ability.ProcedureApplicability`, `Ability.ProcedureExecution` | Show candidate allocation rules and their random source. Ask which rule gives every candidate the same chance and use it with a supplied draw to make the decision. Include a plausible rule that gives equal chances to the drawn numbers but unequal chances to the candidates. | `fair-random-decisions` | ＋ `random-allocation-rule` | ＋ `fair-decision-procedure` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 10 | 11 |
| `ontologyTodos` | 2 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Outcome, value and probability are different quantities.** With two coin tosses, HT and TH are different elementary outcomes but both give one head. A variable definition assigns the value. Building its mass function adds the model probabilities or counts behind that value. A graph must preserve the resulting weights.
2. **The source of the weights matters.** A.3 starts from a specified chance model, which may have unequal elementary probabilities. A.4 starts from observed frequencies. Preserve that provenance in both distribution construction and the ensuing expectation. A.2 also permits a fully supplied distribution, so its general calculation needs neither provenance claim. The multiple-choice test and household examples illustrate these distinctions.
3. **Expected payoff and decision analysis.** `edugraph-ts` 0.39.0 has `ExpectedValue`, `ProbabilityModel` and descriptors for monetary representations. A game’s payoff schedule assigns a consequence to each outcome. Neither a currency symbol nor a generic weighted mean identifies that setting. For B.5b the expected-value ordering and the learner’s evaluation already give an explicit decision criterion. B.7 allows decisions based directly on outcome probabilities and requires analyzing the actions and their consequences. Merely evaluating the adequacy of a probability model would elicit different work.
4. **Fairness concerns the assignment.** For B.6 the uniform law applies to the final recipients. A fair device alone leaves open how its outcomes map to candidates. A static exercise can show this mapping and a draw and elicit the actual decision.
5. **Decisions under uncertainty (P1).** Open proposal #100 considers five modeling tasks across domains. They cover defining a measure, idealizing an object, producing a feasible design, establishing optimality and judging a strategy. `ProbabilityBasedDecisionAnalysis` was the original candidate Area for B.7. The issue asks whether `Ability.Evaluation` with an existing probability Area captures choosing a strategy by the probabilities of meeting a goal, in a game or when choosing a route for on-time arrival. It also asks whether a proposed `Ability.ModelFormulation` captures earlier actions such as defining a crowding measure or choosing a geometric model. The ontology TODO remains open pending the Area and Ability decision. [Modeling proposal #100](https://github.com/christian-bick/edugraph-ontology/issues/100)
6. **Interpretation Abilities (C2).** `S-MD.A.2-interpret-expectation` keeps `Ability.ResultInterpretation`. The expected value is the result of the weighted-mean calculation in the sibling definition, and the learner explains what it means for repeated plays of the model. No S-MD row uses `Ability.Interpretation`.

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| A.1 variable definition | `Area.SampleSpace`, `Area.RandomVariable` | Generator `finite-random-variable` | Supply elementary outcomes, a quantity and a total numerical assignment. |
| A.1 variable definition | `Ability.ConceptSpecification` | View `random-variable-definition` | Elicit the particular numerical rule for the named quantity over the supplied outcomes. |
| A.1 graph, A.3–4 distribution construction | `Area.ProbabilityMassFunction` | Generator `finite-random-variable` | Distinct numerical values and their full probability masses sum to one. |
| A.1 graph | `Scope.BarGraph` or `Scope.ProbabilityHistogram`, `Ability.VisualArticulation` | View `probability-distribution-graph` | Require a labeled graph with the correct probability encoding for the requested display. The source of a graph may be a table. |
| A.2–4 expectation | `Area.ExpectedValue` | Generator `finite-random-variable` | Supply exact values and weights underlying their weighted mean. |
| A.3 theory | `Area.ProbabilityModel`, `Scope.ComputedEvidence` | Generator `finite-random-variable` | Show the stated experiment, rule and derivation of the weights from the model. |
| A.4 empirical | `Area.RelativeFrequency`, `Scope.ObservedDataEvidence` | Generator `finite-random-variable` | Identify the observation process, counts and whole sample from which the weights arise. |
| A.3–4 distribution construction | `Ability.ProcedureExecution` | View `discrete-distribution-construction` | Require the learner to form the value probabilities, with a completed distribution in the solution. |
| A.2–4 expectation calculation | `Ability.ProcedureExecution` | View `finite-expectation-calculation` | Require probability weighting, summation and an answer in context. |
| A.2 expectation interpretation | `Ability.ResultInterpretation` | View `expectation-interpretation` | Elicit the meaning of the predicted mean of repeated outcomes. |
| B.5b strategy comparison | `Area.ExpectedValue`, `Area.NumericOrder` | Generator `decision-payoff-model` | The paired schedules determine comparable expected outcomes with a defined order. |
| B.5b strategy comparison | `Ability.Evaluation` | View `expected-strategy-comparison` | Ask for a justified judgment using the expected-value criterion. |
| B.6 fair allocation | `Area.DiscreteUniformDistribution` | Generator `random-allocation-rule` | Determine the induced selection probabilities for each candidate and supply a valid draw. |
| B.6 fair allocation | `Ability.ProcedureApplicability`, `Ability.ProcedureExecution` | View `fair-decision-procedure` | The learner assesses equality of selection probabilities, then applies the selected rule to decide who receives the allocation. |

#### Expected Active Matches

No active pairs are expected to be added or removed by S-MD. A read-only probe of every proposed implementation permutation with the production matcher found no matches against the baseline catalog. The named modules supply the missing evidence in the proposed design.

#### Matching-Diff Review

1. Check that `uniform-chance-model` and `uniform-chance-event` continue to serve their Grade 7 targets. Their spinner and event payloads do not supply a variable, probability-weighted payoffs, or candidate allocation rules.
2. `chance-process` currently supports comparing a chance model with observed frequencies. A.4 requires probabilities for numerical variable values and ultimately a weighted estimate. Check that its Grade 7 paths persist and that it acquires no S-MD match.
3. An existing data-display view can already draw frequency information. Check that it gains no S-MD graph target unless it elicits construction of the variable’s probability distribution.

#### Distinctness Review

- An A.2 calculation can use the numbers from an A.3 or A.4 task. The source-specific definitions additionally require either a derivation from model assumptions or evidence from observed frequencies. Neither source-specific competency implies the other.
- A.1 graphing and A.3/A.4 construction share the probability mass function. Drawing probabilities and deriving them from a process impose distinct learner actions. The expectation and interpretation leaves likewise require distinct responses.
- Grade 7 includes equal-weight models, empirical event probabilities and event ordering. Check these neighbors against fair allocation, empirical variable distributions and expected-strategy comparison in the Pass 2 `target-distinctness.md`.

## Open Questions

None.
