# Complete fraction annotations

December 5, 2026

## Before

Some fraction generators selected a broad number kind and chose the written denominator
later. A number-line task could label `11/6` as improper while omitting sixths. A supplied
number-kind label activates supervision for the whole family, so the missing claim became
an error in the training annotation.

## After

Generators grouped native outcomes into weighted profiles with complete claims for the
quantities the learner must use. The number-line profile for `11/6` covers the improper
endpoint, sixths and the required unit step `1/6`. Related fraction, measurement and
decimal tasks adopted the same pattern. The repair retained the existing CCSS targets,
matches and sample keys. [PR #12](https://github.com/christian-bick/edugraph-dataset/pull/12)

## Important decisions

Weights preserved the original mathematical distributions. A view's prompt determined
which intermediate quantities counted as evidence. Inverse division exposed the unreduced
fraction where the learner had to use it, and mixed product relations used the full
operands. Reading a supplied scale remained separate from constructing equal partitions.

Release `v0.37.0-03` passed the canonical build and strict VQA audit. Its Hugging Face and
GitHub lens catalogs matched byte for byte. The 12 lenses, 101 members and ontology
`v0.37.0` carried forward. The policy hash changed when assertion ordering switched to
code-unit order. [GitHub Release](https://github.com/christian-bick/edugraph-dataset/releases/tag/v0.37.0-03) ·
[Immutable dataset](https://huggingface.co/datasets/christian-bick/edugraph-exercises/tree/09f592a3068b9ca3b086c260299d90e3abad1b12) ·
[Verified lens catalog](https://huggingface.co/datasets/christian-bick/edugraph-exercises/resolve/09f592a3068b9ca3b086c260299d90e3abad1b12/label-lenses.json)

## Follow-up

Classifier adoption is tracked downstream. The handoff preserves the original gold for
epoch-one-through-four results and keeps the final assessment reserved. [edugraph-classify #7](https://github.com/christian-bick/edugraph-classify/issues/7) ·
[Classifier lens contract](../plan/classifier-lenses.md)
