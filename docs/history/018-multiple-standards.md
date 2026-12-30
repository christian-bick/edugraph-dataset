# A second mathematics standard in the explorer

December 28, 2026 · [PR #28](https://github.com/christian-bick/edugraph-dataset/pull/28)

## Before

The explorer understood CCSS grades, domains and clusters directly. That structure
could not express German mathematics standards at school milestones. Two milestones
can use identical wording for separate requirements, and upper secondary courses
can follow different alternatives.

## After

A registry selects a standard and dimension. An adapter supplies its ordered
hierarchy, applicability and source identities. Both curricula use the same search,
navigation, backlog and evidence display. A reader can inspect coverage across a
whole standard or within a grade or stage. Existing links still open CCSS Content.

The KMK adapter reads a reviewed offline snapshot. It preserves Primary, ESA, MSA
and AHR, including course levels and alternatives. Versioned coverage bundles let
the browser load one selection while keeping its tree, statistics and provenance
together. Preview can expose a newly registered curriculum before it has released
exercises.

## Important decisions

Germany’s Standing Conference of the Ministers of Education and Cultural Affairs
(KMK) adopts the standards. IQB publishes the vocabularies used for identifiers
and structure. The importer keeps the edition and full URI because short identifiers
repeat. Independent English summaries and editorial notes let reviewers check a
source revision without redistributing exam items or translating the standards
wholesale. The [source inventory](../plan/iqb/research.md#source-material) records
the distinction.

The [CCSS baseline](artifacts/ccss-baseline.md) anchored the migration. Separating
a curriculum's Content and Processes from the ontology's Area, Ability and Scope
also left room for independently authored process requirements.

## Follow-up

[Introduce Processes after Content completion](../plan/iqb/README.md#7-independent-processes).
