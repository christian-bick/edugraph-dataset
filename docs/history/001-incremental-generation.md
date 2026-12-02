# Incremental generation

2026-08-21–24

## Before

Coverage rebuilt the same generator/view compatibility index for each target, and release
workflows repeated that calculation. Scoped generation also copied the complete dataset before
replacing a small part. Routine edits therefore paid for work unrelated to the change.

## After

Generation and evaluation shared a dependency graph with content identities. A local change
could rebuild its affected outputs while retaining unrelated artifacts. Dataset publication
became transactional: failed work left the previous dataset intact.

## Important decisions

The August pipeline refactor (`4ab23469`) established one dependency system for matching,
generation and downstream outputs. The later atomic-delta change (`b5ba06d7`) made evaluation
updates follow the same publication discipline.

The design distinguished a false cache hit, which could publish incorrect content, from an
avoidable miss, which wasted work. Reuse therefore depended on complete input identity and
intact outputs. Ontology changes were tracked through the affected entities and relations;
unverifiable external updates retained the pinned input. Capability or structural changes could
fall back to authoritative reconstruction instead of guessed reuse.

Ordinary work was expected to scale with input records, dependency edges and necessary output.
Exhaustive diagnostics stayed separate from production matching. Release preparation retained
a complete pass, while machinery changes required an explicit rebuild or reset because they
could alter the meaning of the graph itself.

Later [retention tooling](014-immutable-store-retention.md) added deliberate cleanup of old
unreachable artifacts while protecting retained generations and active snapshot references.

## Learnings

Incremental execution is trustworthy only when identity and publication are designed together.
A second cache or invalidation mechanism would weaken that shared account of causality.
