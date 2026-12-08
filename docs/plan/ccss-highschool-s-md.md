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

None.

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
| `S-MD.B.5a-find-expected-game-payoff` Calculate the expected payoff of a game | `Area.ExpectedValue`, `Scope.GameOfChancePayoff`, `Ability.ProcedureExecution` | Supply outcome probabilities and money or point payoffs. Subtract any entry fee when given gross prizes. Weight the net payoffs and report the expectation per play. | `game-of-chance-payoffs` | △ `decision-payoff-model` | △ `finite-expectation-calculation` |
| `S-MD.B.5b-compare-expected-values` — Evaluate and compare strategies by expectation | `Area.ExpectedValue`, `Area.NumericOrder`, `Ability.Evaluation` | Identify the alternatives, their payoff schedules and the outcome probabilities. Ask for a choice justified by comparing expected returns or expected costs with the correct units and direction. | `expected-value-strategy-comparison` | ＋ `decision-payoff-model` | ＋ `expected-strategy-comparison` |
| `S-MD.B.6-make-fair-decision` — Select and use a fair random procedure | `Area.DiscreteUniformDistribution`, `Ability.ProcedureApplicability`, `Ability.ProcedureExecution` | Show candidate allocation rules and their random source. Ask which rule gives every candidate the same chance and use it with a supplied draw to make the decision. Include a plausible rule that gives equal chances to the drawn numbers but unequal chances to the candidates. | `fair-random-decisions` | ＋ `random-allocation-rule` | ＋ `fair-decision-procedure` |
| `S-MD.B.7-analyze-probabilistic-decision` Analyze a strategy under uncertainty | `Area.ProbabilisticDecisionAnalysis`, `Area.NumericOrder`, `Ability.Evaluation`. Alternatives [`Area.ProbabilityEvent`], [`Area.ConditionalProbability`, `Ability.ProcedureExecution`], [`Area.AdditionProbabilityRule`, `Ability.ProcedureExecution`] or [`Area.ExpectedValue`, `Ability.ProcedureExecution`]. | Order the alternative probabilities or costs, including a benchmark when given. Link the consequences to the goal. The event profile uses supplied chances directly. The other profiles request the corresponding probability or expected-cost calculation and a justified decision. | `probability-based-decisions` | △ `decision-payoff-model` | ＋ `probability-decision-judgment` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 0 | 0 |
| `implementationTodos` | 12 | 16 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 0 declarations | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Outcome, value and probability are different quantities.** With two coin tosses, HT and TH are different elementary outcomes but both give one head. A variable definition assigns the value. Building its mass function adds the model probabilities or counts behind that value. A graph must preserve the resulting weights.
2. **The source of the weights matters.** A.3 starts from a specified chance model, which may have unequal elementary probabilities. A.4 starts from observed frequencies. Preserve that provenance in both distribution construction and the ensuing expectation. A.2 also permits a fully supplied distribution, so its general calculation needs neither provenance claim. The multiple-choice test and household examples illustrate these distinctions.
3. **Expected payoff and decision analysis.** Preview 12 supplies `Scope.GameOfChancePayoff` under `Scope.ProbabilityRepresentation`. It requires an outcome–probability–payoff schedule for a player and admits gross prizes with a stated cost to play. In B.5a the learner computes one expectation. B.5b compares expected values across strategies. B.7 can judge a strategy directly by its chance of meeting a goal. [Game-payoff representation #111](https://github.com/christian-bick/edugraph-ontology/issues/111)
4. **Fairness concerns the assignment.** For B.6 the uniform law applies to the final recipients. A fair device alone leaves open how its outcomes map to candidates. A static exercise can show this mapping and a draw and elicit the actual decision.
5. **Decisions under uncertainty (P1).** The release supplies `Area.ProbabilisticDecisionAnalysis`. Every B.7 task evaluates an action’s consequences against the stated objective. It uses the eligible `Area.NumericOrder` when learners rank the chances or costs and `Ability.ProcedureExecution` on profiles requiring a calculation. The mapping’s “Calculation / Comparison” are descriptions of additional work. The preview defines the comparison as an Area and supports procedure execution as the learner action. [Modeling reference mapping #100](https://github.com/christian-bick/edugraph-ontology/issues/100#issuecomment-7532868762)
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
| B.5a expected game payoff | `Scope.GameOfChancePayoff`, `Area.ExpectedValue` | `decision-payoff-model` generator introduced by B.5b | A single-game profile supplies outcomes, probabilities, gross or net payoffs and any fee. It exposes the same finite value–probability data needed for an expectation. |
| B.5a payoff calculation | `Ability.ProcedureExecution` | `finite-expectation-calculation` view introduced by A.2 | Accept the game payload and require the expected net payoff per play with units. |
| B.7 decision under uncertainty | `Area.ProbabilisticDecisionAnalysis`, `Area.NumericOrder` and the selected probability Area | `decision-payoff-model` generator | Give outcome distributions for the actions, a goal or benchmark, and the values or probabilities to compare. Include nonmonetary event goals. |
| B.7 strategy judgment | `Ability.Evaluation`, with `Ability.ProcedureExecution` on calculation profiles | `probability-decision-judgment` leaf view | Ask for a reasoned judgment. A calculation profile requires the underlying probability or expectation and then the choice. |
| B.6 fair allocation | `Area.DiscreteUniformDistribution` | Generator `random-allocation-rule` | Determine the induced selection probabilities for each candidate and supply a valid draw. |
| B.6 fair allocation | `Ability.ProcedureApplicability`, `Ability.ProcedureExecution` | View `fair-decision-procedure` | The learner assesses equality of selection probabilities, then applies the selected rule to decide who receives the allocation. |

#### Expected Active Matches

S-MD contributes no active pairs. The preview matcher returned zero pairs for all 16 implementation permutations, including the game-payoff and decision-analysis profiles.

#### Matching-Diff Review

1. Check that `uniform-chance-model` and `uniform-chance-event` continue to serve their Grade 7 targets. Their spinner and event payloads do not supply a variable, probability-weighted payoffs, or candidate allocation rules.
2. `chance-process` currently supports comparing a chance model with observed frequencies. A.4 requires probabilities for numerical variable values and ultimately a weighted estimate. Check that its Grade 7 paths persist and that it acquires no S-MD match.
3. An existing data-display view can already draw frequency information. Check that it gains no S-MD graph target unless it elicits construction of the variable’s probability distribution.

#### Distinctness Review

- An A.2 calculation can use the numbers from an A.3 or A.4 task. The source-specific definitions additionally require either a derivation from model assumptions or evidence from observed frequencies. Neither source-specific competency implies the other.
- A.1 graphing and A.3/A.4 construction share the probability mass function. Drawing probabilities and deriving them from a process impose distinct learner actions. The expectation and interpretation leaves likewise require distinct responses.
- The B.5a game profile contains the mathematical task of calculating an expectation in A.2 and adds its game schedule. B.5b orders strategies by expected value. B.7 also handles direct event probabilities, conditional risks, unions and comparisons with a benchmark.
- Grade 7 includes equal-weight models, empirical event probabilities and event ordering. Check these neighbors against fair allocation, empirical variable distributions and expected-strategy comparison in the Pass 2 `target-distinctness.md`.

## Open Questions

None.
