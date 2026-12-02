# Performance safeguards and follow-ups

The generation, matching, coverage, and validation performance migration is complete for the
supported development paths. This file retains its performance contract and deferred opportunities,
not the completed implementation log. Current architecture and commands are documented in
[DOCS.md](../../DOCS.md#specs-and-the-union-dataset).

## Performance contract

1. Every generation and validation task must scale linearly.
2. Development tasks must be processable as a delta of content changes.
3. External changes must use reliable record-, entity-, or relation-level deltas. During development,
   retain the pinned input and report why an external update was ignored when its delta cannot be
   established reliably.

Linear means `O(input records + dependency edges + necessary output)`. Exhaustive rejection
diagnostics may have larger output, but must be explicit and separate from production matching.
Use work-counter growth tests, not timing alone, to establish complexity.

Reuse the shared dependency graph and its content identities rather than adding a second
invalidation system. Release verification remains a complete linear pass. Ordinary generator/view
implementation changes use the affected closure; capability, structure, and ambiguous changes
currently fall back to one authoritative linear graph build.

False cache hits are correctness defects; avoidable false misses are performance defects. Reuse
requires complete input identity and verified output integrity. Publication must remain atomic,
and failed work must leave the previous dataset intact. Machinery changes require the explicit
rebuild/reset workflow in [DOCS.md](../../DOCS.md#rules-that-keep-invalidation-minimal).

## Deferred opportunities

Immutable-store retention, conditional finer target ownership and optional field-origin provenance
are tracked in the [remaining-work index](../plan/README.md#deferred-design-and-maintenance).
They do not reopen this completed migration. Any implementation must preserve the performance
contract above, use existing graph indexes, and distinguish retention from cache validity.
