# Sharing exercise evidence across standards

December 29, 2026 · [PR #29](https://github.com/christian-bick/edugraph-dataset/pull/29) and [PR #30](https://github.com/christian-bick/edugraph-dataset/pull/30)

## Before

The KMK Primary pilot requested many exercises that CCSS already supplied.
Generating each standard separately repeated rendering and visual review.
Joining the results by question could also miss identical solutions on opposite
sides of the training and validation split.

## After

One planner collects requests across standards before scheduling any draws.
A shared store preserves each physical sample, its owner and its review reference.
Every qualifying competency keeps its own association. Adding a standard that can
use existing evidence needs no new images or copied judgments.

Authors applied this model across the four KMK stages. A requirement can have
working exercises alongside implementation gaps, missing ontology distinctions
and explicit limits on what a static response can demonstrate. The explorer can
therefore distinguish an authored requirement from one with full release evidence.

## Important decisions

The [crosswalk](../plan/iqb/crosswalk.csv) helped authors find candidate tasks.
They compared the mathematical work, learner action and domain before declaring
equivalence. For example, ESA and MSA can share a builder for finding a missing
side while retaining distinct source IDs. A broader construction task keeps its
own definition.

Physical reuse has a separate test. The requested labels, generator and view
must fit, and the recorded draw must satisfy each consumer’s constraints. The
planner preserves existing identities when aliases change. Checks cover questions
and solutions independently. A change to a review checklist can invalidate a
judgment while leaving the image reusable.

## Follow-up

[Resolve the remaining KMK Content packages](../plan/iqb/README.md#6-complete-content).
