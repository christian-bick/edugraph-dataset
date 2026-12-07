# CCSS High School S-CP Target-Spec Plan

Part of the [consolidated high school plan](ccss-highschool.md), step 11 of its suggested order.

## Source Scope

The tracked CCSS tree places these leaves under High School → Statistics & Probability → S-CP. Cluster A addresses independence, conditional probability and data. Cluster B specifies a uniform probability model. The proposed file is `src/spec/ccss/highschool-s-cp.ts`.

| Leaf | Source quotation |
|---|---|
| `S-CP.A.1` | “Describe events as subsets of a sample space (the set of outcomes) using characteristics (or categories) of the outcomes, or as unions, intersections, or complements of other events (“or,” “and,” “not”).” |
| `S-CP.A.2` | “Understand that two events A and B are independent if the probability of A and B occurring together is the product of their probabilities, and use this characterization to determine if they are independent.” |
| `S-CP.A.3` | “Understand the conditional probability of A given B as P(A and B)/P(B), and interpret independence of A and B as saying that the conditional probability of A given B is the same as the probability of A, and the conditional probability of B given A is the same as the probability of B.” |
| `S-CP.A.4` | “Construct and interpret two-way frequency tables of data when two categories are associated with each object being classified. Use the two-way table as a sample space to decide if events are independent and to approximate conditional probabilities. For example, collect data from a random sample of students in your school on their favorite subject among math, science, and English. Estimate the probability that a randomly selected student from your school will favor science given that the student is in tenth grade. Do the same for other subjects and compare the results.” |
| `S-CP.A.5` | “Recognize and explain the concepts of conditional probability and independence in everyday language and everyday situations. For example, compare the chance of having lung cancer if you are a smoker with the chance of being a smoker if you have lung cancer.” |
| `S-CP.B.6` | “Find the conditional probability of A given B as the fraction of B’s outcomes that also belong to A, and interpret the answer in terms of the model.” |
| `S-CP.B.7` | “Apply the Addition Rule, P(A or B) = P(A) + P(B) – P(A and B), and interpret the answer in terms of the model.” |
| `S-CP.B.8` | “Apply the general Multiplication Rule in a uniform probability model, P(A and B) = P(A)P(B\|A) = P(B)P(A\|B), and interpret the answer in terms of the model.” |
| `S-CP.B.9` | “Use permutations and combinations to compute probabilities of compound events and solve problems.” |

## Proposed Disposition

### Proposed Active Targets

| Prefix / competency | Builder dimensions (permutations) | Required artifact evidence | Expected production matches |
|---|---|---|---|
| `S-CP.A.4-construct-two-way-frequency-table` — construct a count table from paired categorical records | `addLabels([Area.FrequencyDistribution, Scope.TwoWayTable, Ability.VisualArticulation])` (1) | Each person has both category labels. The learner tallies their intersections into a blank table with labeled axes and completes its row and column margins. | `bivariate-categorical-data#two-way-table-construction` |
| `S-CP.A.4-interpret-two-way-frequency-table` — interpret joint and marginal counts | `addLabels([Area.FrequencyDistribution, Scope.TwoWayTable, Ability.Interpretation])` (1) | A filled count table highlights a cell. The learner explains whom it counts and how the row total changes the group under discussion. | `bivariate-categorical-data#two-way-table-interpretation` |

### Proposed Beyond-Scope Entries

None.

### Proposed Intentional Equivalences

| Definition pair | Reason |
|---|---|
| `S-CP.A.4-construct-two-way-frequency-table` ↔ `S-ID.B.5-construct-two-way-frequency-table` | Both ask the learner to tally paired categories for the same observations and construct the joint and marginal counts. Either completed task demonstrates the entire table-construction competency of the other. S-CP addresses probability and independence separately. S-ID addresses relative frequencies and association separately. Declare the pair once in `highschool-s-cp.ts`. |

### Proposed Ontology TODOs

None.

### Proposed Implementation TODOs

A bare module id means reuse, △ means expand and ＋ means new. Each row gives the full target prefix. Shared labels go in `addLabels`. Alternative groups go in one `applyLabelVariants` call.

| Leaf / competency | Proposed labels and dimensions | Evidence required from a future artifact | Implementation TODO | Generator | View |
|---|---|---|---|---|---|
| `S-CP.A.1-describe-event-by-attributes` | `Area.ProbabilityEvent`, `Area.SampleSpace`, `Area.SubsetIdentification`, `Ability.ConceptSpecification` (1) | Given a finite outcome universe with attributes and a highlighted subset, state a membership rule that selects exactly that subset. For a numbered spinner, “an even number” must account for every selected and unselected sector. | `event-subset-descriptions` | △ `compound-event-subsets` | ＋ `event-subset-description` |
| `S-CP.A.1-describe-event-set-operations` | `Area.ProbabilityEvent`, `Area.SampleSpace`, `Ability.ConceptSpecification` × [`Area.SetUnion`] / [`Area.SetIntersection`] / [`Area.SetComplement`] (3) | Given named input events and a specified subset, describe it using inclusive “or,” “and” or “not.” The universe determines a complement. Show overlapping and exclusive members where needed to disambiguate union and intersection. | `event-subset-descriptions` | △ `compound-event-subsets` | ＋ `event-subset-description` |
| `S-CP.A.2-test-independence-by-product` | `Area.EventIndependence`, `Ability.ProcedureExecution`, `Ability.ConceptClassification` (1) | Give compatible exact marginal and joint probabilities. Multiply the margins, compare with the intersection and use the defining equality to classify the events. Include models with both outcomes of the test. | `two-event-probability-models` | ＋ `two-event-probability-model` | ＋ `event-independence-product-test` |
| `S-CP.A.3-explain-conditional-probability-ratio` | `Area.ConditionalProbability`, `Ability.ProcedureUnderstanding` (1) | Explain why the joint probability is divided by the positive probability of the conditioning event. A mass diagram or table makes visible which outcomes remain and why their masses must be rescaled. | `two-event-probability-models` | ＋ `two-event-probability-model` | ＋ `conditional-probability-ratio-explanation` |
| `S-CP.A.3-interpret-independence-under-conditioning` | `Area.EventIndependence`, `Area.ConditionalProbability`, `Ability.Interpretation` (1) | Relate P(A given B) to P(A) and P(B given A) to P(B) in the same model with positive margins. Explain why knowing either event leaves the chance of the other unchanged for independent events. | `two-event-probability-models` | ＋ `two-event-probability-model` | ＋ `conditional-independence-interpretation` |
| `S-CP.A.4-decide-independence-from-frequency-table` | `Area.FrequencyDistribution`, `Area.EventIndependence`, `Scope.TwoWayTable`, `Ability.ProcedureExecution`, `Ability.ConceptClassification` (1) | Select uniformly from the recorded individuals. Use a joint count and its margins to compare a joint probability with the product of the margins, then decide independence for that finite selection model. | `two-way-table-event-probability` | △ `bivariate-categorical-data` | ＋ `two-way-table-independence-test` |
| `S-CP.A.4-estimate-conditional-probability-from-table` | `Area.ConditionalRelativeFrequency`, `Area.ConditionalProbability`, `Scope.TwoWayTable`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation` (1) | State the sampling context. Divide the intersection count by the conditioning group count. Identify the event and subgroup for which this observed fraction estimates a probability. Vary row and column conditioning with positive denominators. | `two-way-table-event-probability` | △ `bivariate-categorical-data` | ＋ `two-way-table-conditional-estimate` |
| `S-CP.A.5-explain-everyday-conditioning` | `Area.ConditionalProbability`, `Ability.ConceptClassification`, `Ability.TextualArticulation` (1) | In a short everyday scenario, identify which chance statement conditions on the given group. Explain its meaning in plain language and distinguish the reversed condition using the named groups. | `two-event-probability-models` | ＋ `two-event-probability-model` | ＋ `everyday-event-explanation` |
| `S-CP.A.5-explain-everyday-independence` | `Area.EventIndependence`, `Ability.ConceptClassification`, `Ability.TextualArticulation` (1) | From stated everyday chance information, recognize whether learning the first outcome changes the chance of the second. Explain the classification in ordinary words. Include dependent examples as well. | `two-event-probability-models` | ＋ `two-event-probability-model` | ＋ `everyday-event-explanation` |
| `S-CP.B.6-find-and-interpret-conditional-probability` | `Area.ClassicalProbability`, `Area.ConditionalProbability`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation` (1) | A finite model identifies equally likely elementary outcomes. Restrict to B, count the outcomes in B that also satisfy A, form the fraction and explain it as the chance of A given B. | `two-event-probability-models` | ＋ `two-event-probability-model` | ＋ `conditional-outcome-fraction` |
| `S-CP.B.7-apply-event-addition-rule` | `Area.AdditionProbabilityRule`, `Area.DiscreteUniformDistribution`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation` (1) | Show why the elementary outcomes are equally likely. Compute the probability of inclusive “or” from the margins and overlap. Interpret the resulting chance in the named model. Include genuinely overlapping events and a disjoint case. | `two-event-probability-models` | ＋ `two-event-probability-model` | ＋ `compound-event-rule-application` |
| `S-CP.B.8-apply-event-multiplication-rule` | `Area.MultiplicationProbabilityRule`, `Area.DiscreteUniformDistribution`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation` (1) | In an explicit uniform elementary-outcome model, multiply a marginal by the probability of the other event given the first. Account for both conditioning orders and interpret the joint chance. Include dependent events for which multiplying the two margins would fail. | `two-event-probability-models` | ＋ `two-event-probability-model` | ＋ `compound-event-rule-application` |
| `S-CP.B.9-compute-compound-probabilities-by-counting` | `Area.ClassicalProbability`, `Ability.ProcedureIdentification`, `Ability.ProcedureExecution` × [`Area.OrderedSelectionWithoutRepetition`] / [`Area.PermutationCounting`] / [`Area.BinomialCoefficient`] (3) | Decide whether order matters, then count favorable and total outcomes on the same equally likely basis. A random podium assigns distinct places, a shuffled lineup arranges all entrants, and a random committee selects a subset. | `combinatorial-event-counting` | ＋ `combinatorial-event-selections` | ＋ `counting-based-event-probability` |
| `S-CP.B.9-solve-selection-count-problems` | `Ability.ProcedureIdentification`, `Ability.ProcedureExecution` × [`Area.OrderedSelectionWithoutRepetition`] / [`Area.PermutationCounting`] / [`Area.BinomialCoefficient`] (3) | In a chance situation, determine how many allowable arrangements or groups meet the event condition, for example committees with a designated member. Explain the role of order and apply the counting method. The requested result is a number of configurations. | `combinatorial-event-counting` | ＋ `combinatorial-event-selections` | ＋ `selection-count-problem` |

### Disposition Summary

| Disposition | Definitions/entries | Permutations |
|---|---:|---:|
| `spec` | 2 | 2 |
| `implementationTodos` | 14 | 20 |
| `ontologyTodos` | 0 | n/a |
| `beyondScope` | 0 | n/a |
| `equivalentTargets` | 1 declaration | n/a |

## Detailed Design Decisions

### Ontology Design Decisions

1. **Model and empirical evidence.** The pinned `edugraph-ts` 0.39.0 distinguishes conditional probability under a probability law, conditional relative frequency in observed cases, and event independence. A.4's finite-table independence judgment concerns a uniform draw from the stated records. Its population probability estimate needs a sampling context. The source's school survey illustrates how the observations might be collected. The mathematical tasks can use supplied records.
2. **Uniform elementary outcomes.** Cluster B makes uniformity part of the task. B.6 and the B.9 probability task use `Area.ClassicalProbability` because favorable and total outcomes are counted. The addition and multiplication tasks explicitly establish the uniform model and use the respective rule. A.3 also works for unequal outcome masses and requires the positive conditioning probability. The reverse conditional in A.5 is a change of reference group. Bayes' formula adds a procedure the leaf does not require.
3. **Choosing a counting method.** Use `Area.OrderedSelectionWithoutRepetition` for a partial ranking, its specialization `Area.PermutationCounting` when every member is arranged, and `Area.BinomialCoefficient` for a fixed-size subset of distinct members. Record order sensitivity and the no-replacement or distinct-member condition in the artifact. B.9's probability calculation and applied counting problem have different observable results. The counting problems remain in the domain of arrangements or selections in chance experiments.
4. **Observable learner action.** A.1 elicits a description that specifies membership, whether by a characteristic or a set operation. The Grade 7 identification view supplies the rule and asks learners to mark members. A.2 couples a numerical check with a classification. A.3 explains the definition and the unchanged conditional chances. A.5 requires recognition and an everyday written explanation, which the proposed leaf can assess directly.
5. **Interpretation Abilities (C2).** `Ability.Interpretation` explains given information: the highlighted cell and margin of the A.4 count table, which copies the count permutation of `8.SP.A.4-interpret-two-way-table`, and the meaning of unchanged conditional probabilities in A.3. `Ability.ResultInterpretation` explains a value that the task computes: the conditional estimate of A.4 and the probabilities of B.6, B.7 and B.8, where the source says “interpret the answer in terms of the model”. The review changed no S-CP Ability.
6. **Reuse of Grade 8 targets (C3).** Both active builders are single permutations of live Grade 8 builders and keep their labels and production pairs. Each Grade 8 builder also has a relative-frequency variant, so no equivalence with Grade 8 is declared.

### Implementation Design Decisions

#### Label Ownership

| Target family | Claim / dimension | Expected capability owner | Required artifact evidence |
|---|---|---|---|
| A.4 count-table construction and interpretation | `Area.FrequencyDistribution` | `bivariate-categorical-data` | Paired records, integer cells and consistent row and column totals. |
| A.4 count-table construction | `Scope.TwoWayTable`, `Ability.VisualArticulation` | `two-way-table-construction` | Construct the two-way array with joint counts and margins from individual records. |
| A.4 count-table interpretation | `Scope.TwoWayTable`, `Ability.Interpretation` | `two-way-table-interpretation` | Translate the highlighted joint cell and its row total into statements about named people or groups. |
| A.1 descriptions | `Area.ProbabilityEvent`, `Area.SampleSpace` with `Area.SubsetIdentification` or the selected `Area.SetUnion`, `Area.SetIntersection`, `Area.SetComplement` | `compound-event-subsets` | Universe and event membership, including operand events for a set operation, determine exactly the answer subset. |
| A.1 descriptions | `Ability.ConceptSpecification` | `event-subset-description` | Supply a defining membership condition or an expression in named input events that selects the indicated outcomes. |
| A.2, A.3, A.5 | `Area.EventIndependence` and/or `Area.ConditionalProbability`, as selected above | `two-event-probability-model` | Named events, valid joint and marginal masses, relevant positive conditioning masses and the associated chance statements are available in the evidence. |
| A.2 product test | `Ability.ProcedureExecution`, `Ability.ConceptClassification` | `event-independence-product-test` | Multiply, compare and classify independent or dependent using the result. |
| A.3 ratio and independence | `Ability.ProcedureUnderstanding` for the ratio / `Ability.Interpretation` for independence | `conditional-probability-ratio-explanation` / `conditional-independence-interpretation`, respectively | Explain restriction and renormalization / explain what both unchanged directional chances mean. |
| A.4 inference from the table | `Area.FrequencyDistribution`, `Area.EventIndependence` for the independence test / `Area.ConditionalRelativeFrequency`, `Area.ConditionalProbability` for the estimate | `bivariate-categorical-data` | Counts and a specified draw from subjects support exact marginal and joint comparisons. Observed subgroup counts and a described sample support a population estimate. |
| A.4 table independence | `Scope.TwoWayTable`, `Ability.ProcedureExecution`, `Ability.ConceptClassification` | `two-way-table-independence-test` | Use table cells and margins to calculate the independence criterion and classify the model. |
| A.4 table estimate | `Scope.TwoWayTable`, `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | `two-way-table-conditional-estimate` | Calculate the subgroup fraction and identify the chance estimated, including the direction of conditioning. |
| A.5 everyday explanations | `Ability.ConceptClassification`, `Ability.TextualArticulation` | `everyday-event-explanation` | Identify the applicable conditional statement or independence classification, then write what it means using the situation's ordinary language. |
| B.6, B.7, B.8 | `Area.ClassicalProbability` with `Area.ConditionalProbability` / `Area.DiscreteUniformDistribution` with `Area.AdditionProbabilityRule` or `Area.MultiplicationProbabilityRule` | `two-event-probability-model` | Equiprobable atoms and their event membership determine favorable counts, relevant overlaps, margins and conditional masses. |
| B.6 conditional fraction | `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | `conditional-outcome-fraction` | Count in the restricted universe, divide, and translate the fraction into a chance statement about that group. |
| B.7–8 rule applications | `Ability.ProcedureExecution`, `Ability.ResultInterpretation` | `compound-event-rule-application` | Apply the specified sum-with-overlap or conditional product rule, then explain the resulting chance of the union or intersection. |
| B.9 counting | Selected `Area.OrderedSelectionWithoutRepetition`, `Area.PermutationCounting` or `Area.BinomialCoefficient`. The probability competency also claims `Area.ClassicalProbability`. | `combinatorial-event-selections` | Distinct objects, sample sizes, order and event constraints determine the selection counts. A probability artifact also establishes equal elementary chances. |
| B.9 counting and probability | `Ability.ProcedureIdentification`, `Ability.ProcedureExecution` | `selection-count-problem` for counts / `counting-based-event-probability` for probabilities | Select the counting method from the order and repetition rules. Execute it to return a count or form a probability from compatible favorable and total counts. |

#### Expected Active Matches

- `S-CP.A.4-construct-two-way-frequency-table` → `bivariate-categorical-data#two-way-table-construction`.
- `S-CP.A.4-interpret-two-way-frequency-table` → `bivariate-categorical-data#two-way-table-interpretation`.
- Expected S-CP change in production-normalized active pairs is +0/−0. Both raw-count permutations already have Grade 8 representatives. A read-only probe with the production matcher found no current pair for any proposed implementation permutation.

#### Matching-Diff Review

1. Verify that the matching snapshot retains the existing Grade 8 representatives for construction and interpretation. Their count profiles must still reach only the intended leaves.
2. Check that the Grade 8 within-group-association view cannot satisfy either A.4 probability task. Its solution compares observed proportions for evidence of association. Both the exact finite-model decision and the sample-based probability estimate request different conclusions.
3. Inspect the Grade 7 event-identification, classical probability and simulation neighbors. A prompt giving the membership rule and asking which outcomes qualify cannot establish A.1 description. Unconditional favorable-over-total tasks cannot establish a conditional denominator. No simulation replaces an exact rule or selection-count computation.

#### Distinctness Review

- The count-table builders are each contained in the corresponding Grade 8 builder, which also includes relative frequencies. Those broader Grade 8 definitions stay distinct. The S-ID table-construction declaration above covers only the complete shared count-building competency.
- A.2's product test, A.3's meaning of unchanged conditional probabilities, A.4's table-based decision and A.5's informal classification share the independence area. Their required mathematical inputs and learner actions distinguish the complete definitions.
- In the B.9 count and probability definitions, adding `Area.ClassicalProbability` marks the additional favorable-over-total step. Numeric answers, outcome membership and the ratio's common counting basis make the difference visible.
- The B.9 builders are adjacent to `A-APR.C.5` in the [A-APR plan](ccss-highschool-a-apr.md) through `Area.BinomialCoefficient`. A-APR expands a binomial power. S-CP counts fixed-size subsets of distinct members. The definitions stay distinct and share no module (consolidated plan, cross-category twins).
- `S-CP.A.4-interpret-two-way-frequency-table` and `S-ID.B.5-interpret-two-way-relative-frequencies` are one label apart. S-ID adds `Area.ConditionalRelativeFrequency` and asks for the joint, marginal and conditional denominators. Both use the view `two-way-table-interpretation`. The S-ID plan expands it with a profile for the three denominators.
- A.2 and the A.4 independence decision elicit the same two Abilities on different payloads, exact probabilities and a table of counts. The same holds for B.6 and the A.4 conditional estimate. Each pair keeps separate leaf views because the response is formed from a different representation. Pass 2 may merge them under C5 if the rendered tasks turn out to differ only by profile.
- Review actual normalized matches and `target-distinctness.md` in Pass 2. These predictions are inputs to that review.

## Open Questions

None.
