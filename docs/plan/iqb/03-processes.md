# Independent Processes and later analysis

[Adoption plan](README.md) · [Content rollout](02-content.md) · [Source research](research.md)

## 7. Independent Processes

**Entry point.** Begin after [Phase 5](02-consolidation.md) has consolidated the shared pipeline and [Phase 6](02-content.md#6-complete-content) has established in-scope Content coverage. Record the Content release, evidence pin, source keys, per-standard denominators, normalized target sets, representative IDs, matching results and exact evidence. Use these as the regression baseline.

### 7A. Bring in the two source hierarchies

| Source | Structure to preserve | Review focus |
|---|---|---|
| [IQB primary](https://github.com/iqb-vocabs/v10/blob/fe57380c7453816ee0e214c6c49f595e8f22f4b2/p1_Prozessbezogene_Kompetenzen.ttl) | 19 entries in six families | Age-appropriate reasoning, explanation, representation and the limits of static evidence |
| [IQB Sek I](https://github.com/iqb-vocabs/v51/blob/3c87171ab29432dae2cef40edc66890d9f137192/p1_Prozessbezogene.ttl) | 67 entries in seven families, shared across ESA and MSA | Retain demand bands and media competencies. Filter by applicable milestone without double-counting the shared hierarchy. |
| [IQB AHR](https://github.com/iqb-vocabs/v55/blob/1e985d194d386aaaf93b16158db6de55bcf8c459/k1_Allgemeinen_Kompetenzen.ttl) | 40 general competency entries in six families | Preserve K identifiers, demand bands and source qualifications separately from Content course levels. |
| [CCSS Mathematical Practice](https://www.thecorestandards.org/Math/Practice/) | MP1–MP8 under the CCSS Processes dimension | Review each practice for distinct competencies. Record deliberate context and level choices without duplicating each practice across every grade. |

Use the [source review procedure](01-foundation.md#1-sources-and-identity) for new revisions. Preserve the [CCSS license and notice](https://www.thecorestandards.org/public-license/) when sourcing the practices. The source totals are 126 IQB entries and eight CCSS practices. Their granularity differs. Do not compare these numbers as counts of equally sized skills.

Expose each hierarchy under its own standard with `processes` as the dimension key. Start with analysis-needed leaves, independent of how many Content targets already carry the corresponding Abilities. Preserve all prior Content paths. A missing Processes hierarchy on a historical release means that dimension was unavailable there.

### 7B. Pilot the authoring method in each standard

For each pilot, read the source requirement and identify an observable performance. Choose a mathematical context in which the learner must perform it. Distinguish interpreting an existing argument, creating an argument, correcting a mistake and expressing a result. Determine which actions the proposed view actually requests and which payload evidence the generator supplies.

| Candidate | Example for review | Evidence boundary |
|---|---|---|
| CCSS MP3, critique | A learner claims 0.35 exceeds 0.4 because 35 exceeds 4. Ask the respondent to identify the flaw and justify a comparison using equal place values. | A prompt asking only for the larger number leaves critique untested. |
| IQB primary 5.2, change of representation | Give data in a table and ask the learner to draw a labelled bar chart preserving the values. | A chart already drawn with a question about the tallest bar tests reading. |
| IQB Sek I 7.3.5, digital algorithm | Ask for spreadsheet formulas implementing a supplied procedure and a check of the results. | Verify how much of the source requirement a static artifact can establish. Showing a screenshot alone cannot establish that the learner operated software. |
| IQB primary 2.3, collaboration | Distinguish evaluating a supplied solution from jointly developing it with another person. | Joint activity may require observation that the dataset cannot supply. Keep any exclusion visible. |

These examples are prompts for later planning. They confer no coverage and specify no approved labels.

1. Reuse the [Content batch workflow](02-content.md#run-each-batch-through-the-existing-workflow) for each process source. Author its own targets with Area, Ability and meaningful Scope. Review the complete action, domain and artifact under the same evidence, equivalence, TODO and beyond-scope rules. Capture a matching baseline for the **whole standard** before changing its targets.
2. Keep process files in the same standard module. The [catalog](../../../src/lib/spec-catalog.ts) sorts direct children and the [validator](../../../src/lib/spec-validator.ts) keeps the first representative for overlapping permutations. Choose file order that leaves existing representatives first, then verify the actual representatives and any changed seeds. Test overlap between dimensions as well as within each.
3. Preserve raw competency associations before normalization. If two complete definitions within one module are genuinely identical, follow [TSPEC-8](../../target-spec.md#tspec-8--definitions-must-be-distinct-exact-semantic-identities-must-be-declared). If a missing distinction makes unlike tasks look identical, refine the truthful claim or record the gap. A dimension-specific label solely to force uniqueness would give the classifier a claim it cannot see.
4. Review the two pilots, then extend by process family and demand band. Prioritize reusable contexts without making the existing Content catalog the boundary of the source. Keep separate counts of reviewed definitions, exclusions, unresolved packages and released evidence per dimension.

### 7C. Display and verify both dimensions

Show the dimension selector when the current standard and channel contain more than one hierarchy. On switching, load the appropriate snapshot and update the overview, search, breadcrumbs, details, backlog and applicability filters together. Reuse the same selected asset source. The nearest applicable hierarchy root is a safer fallback than a grade inferred from a process ID.

| Regression case | Expected result |
|---|---|
| A Content exercise and a process statement mention the same Ability, but no process target exists | The process leaf remains unanalyzed. |
| A process competency has an implementation or ontology gap | Its own backlog reports the package. Existing Content coverage stays unchanged. |
| Different source definitions share an exact qualifying permutation | Both source trails remain traceable. The retained physical sample may be counted once in the union. |
| Two tasks share an Area but require different actions | The evidence for one action cannot automatically satisfy the other. Inspect actual prompts, solutions and matching. |
| A process entry requires observable classroom interaction | An intentional exclusion stays visible and contributes no generated evidence. |
| A new process file changes a Content representative or published sample | Investigate the ordering, explain any justified change and recheck all affected evidence before promotion. |
| A previous release contains only Content | Existing links still open Content. No synthetic process denominator is displayed. |

Verify each affected standard using the shared pipeline and the [combined release rehearsal](02-content.md#4-publication). Compare the Content baseline to the result. A deliberate shared capability improvement may change matching. Record the cause and review the affected targets. Both standards and both dimensions draw from one physical pool. Each dimension retains its own authored associations, coverage and backlog.

## 8. Cross-dimensional analysis

**Purpose.** Show where the independently authored dimensions intersect and which mathematical contexts lack evidence. This view consumes reviewed records. It never writes target membership or coverage status.

1. Select one standard, edition, applicable path and snapshot. Resolve each authored competency to its normalized requested label sets, then to qualifying evidence in the selected asset index. Keep Content-only and Processes-only records in the result.
2. Offer a matrix by Content strand and process family. Distinguish shared mathematical context, identical requested label sets and actual shared sample references. Show the metric and denominator explicitly. Keep unresolved, excluded and unavailable evidence separate from zero overlap.
3. For sample counts, deduplicate by dataset revision, split and file path within the selected snapshot. Preserve question versus solution mode. Aggregate by distinct source identity for leaf counts and by authored definition for competency counts. Do not sum matrix cells as a unique sample total.
4. Let the reader inspect both source paths, actions, requested labels and concrete exercises. For a Content strand with no shared exercise, distinguish absent process targets, unimplemented work, no verified overlap and missing index data. Reuse the browser’s immutable index lookup. Compute the comparison on demand so the ordinary explorer stays fast.

**Verification.** Use fixtures for no overlap, one-to-many sharing, repeated ESA/MSA text, identical labels without a published sample, different actions on the same payload and a failed index request. Compare independent row and column totals to their source snapshots. Confirm that enabling or disabling analysis leaves both coverage reports, the union, manifests and generation inputs untouched.
