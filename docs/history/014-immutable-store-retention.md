# Retaining immutable artifacts deliberately

December 2, 2026

## Before

Immutable generations and shared shards made publication transactional and old snapshots
reproducible, but their storage accumulated indefinitely. Local explorer refreshes already
pruned old snapshot directories while leaving the shared image pool behind.

## After

An explicit maintenance command separated a read-only cleanup preview from its application.
Retention followed references from protected generations and explorer snapshots, allowing old
unreachable artifacts to be identified without treating every historical artifact as disposable.

## Important decisions

The collector protected the current generation, the newest two generations, a recent retention
window and explicit generation pins. A shared shard remained protected if any retained
generation referenced it. Explorer blobs were compared with every existing snapshot, including
legacy copies, while the existing snapshot-directory policy remained separate.

The [retention implementation](../../src/lib/store-retention.ts) refused unknown paths, symbolic
links, corrupt manifests and incomplete references. Applying cleanup required the reviewed
preview's identity and a fresh comparison under writer locks. Explorer publication adopted the
same locking boundary. Old manifests were retired before their unreferenced shards, making
interrupted cleanup recoverable through a new preview.

Readers required a separate operational decision: a writer lock cannot identify a process still
using an older snapshot. Cleanup therefore required an explicit offline-maintenance
acknowledgement, with readers stopped or their generations pinned.

## Learnings

An artifact missing from the current snapshot can still belong to retained history. Safe
retention needs an explicit account of what remains reachable and who may still be reading it.
