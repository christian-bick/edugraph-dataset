---
pretty_name: EduGraph Exercises
license: apache-2.0
task_categories:
- visual-question-answering
- image-classification
language:
- en
tags:
- synthetic
- math
- education
- reasoning
size_categories:
- 1K<n<10K
configs:
- config_name: default
  data_files:
  - split: train
    path: "train/**"
  - split: validation
    path: "validation/**"
---

# EduGraph Exercises Dataset

**EduGraph Exercises** is a synthetic ML dataset of math-related visual problems, precisely labeled for training AI models in the education sector. 

Exercises and solutions are in English. Release `v0.40.0-01` completed in-scope Common Core
State Standards (CCSS) mathematics Content from kindergarten through high school. That release
covers CCSS alone. Check the [Coverage Explorer](https://coverage.edugraph.io) in **Release**
mode for the published standards. **Preview** also includes work under development.

## Mathematics standards

The KMK mathematics Content inventory has 205 requirements across four German educational
milestones. Primary is the end of grade 4, ESA the first school-leaving qualification
(grade 9), MSA the intermediate qualification (grade 10) and AHR the general higher education
entrance qualification (Abitur). The first combined build supports 14 requirements fully
and 127 partially. The other 64 have no active exercises yet.

A joint release includes the supported portion of KMK alongside CCSS. One exercise can
supply evidence for multiple targets across both standards. Each physical sample appears
once in the union. Pending ontology and implementation tasks stay visible in the explorer.
They contribute no training rows. Full in-scope Content coverage requires evidence for all
in-scope competencies. The process standards and mathematical practices are separate work.
For reproducible analysis, pin the same release tag for the dataset, label lenses and
[release assets](https://github.com/christian-bick/edugraph-dataset/releases).

Every image in this dataset is programmatically generated using the [EduGraph Ontology](https://github.com/christian-bick/edugraph-ontology) to ensure that visual features are mathematically bound to their pedagogical labels.

## Quick Links

- **Generation Engine:** [GitHub Repository](https://github.com/christian-bick/edugraph-dataset) (Contribute new generators or views!)
- **Ontology:** [EduGraph Ontology](https://github.com/christian-bick/edugraph-ontology) (Semantic definitions for all labels)
- **Coverage Explorer:** [coverage.edugraph.io](https://coverage.edugraph.io) (Explore standards coverage and generated tasks)

## Dataset Description

The dataset follows a **Label-Driven Generation** paradigm. Instead of labeling existing images, the system uses mathematical constraints to generate problems that satisfy specific educational goals.

### Example Modules
The dataset currently contains exercises for:
- **Arithmetic:** Addition, Subtraction, Multiplication, and Division (Vertical and Box layouts).
- **Counting:** Object counting with various shapes and symbols.
- **Comparison:** Greater than, less than, and equality of numbers.
- **Time:** Analog clock reading at various intervals.
- **High school mathematics** covering expressions and equations, functions, geometry, statistics, and probability.

## Structure & Metadata

### File Layout
The repository root contains `label-lenses.json`, the annotation-family catalog for
this revision, and `lens-supervision.json`, the list of active families per image.
The matching GitHub Release carries the same files.

The root also contains `standards-graph.json`, `standards-graph.schema.json` and
`release-manifest.json`. Check the SHA-256 digests in the manifest before loading the graph.
Select entries from `frameworks` by framework and edition. Within each entry, follow
`roots` and look up codes in `nodes`. For example, CCSS 2010 `3.MD.D.8` offers multiple
alternatives, including `t-d9dcb531bd8924d9`. All IRIs in one alternative are required together.
CCSS 2010 `K.CC.B.4a` has no generated exercise and an empty mappings array.
KMK 2022 `KMK.P22.i1.f5x` includes authored mappings. Some alternatives still await
implementation. Check the asset index for available samples. KMK 2012 contains AHR,
including course levels and alternatives.

The dataset is split into `train` and `validation` folders. Each split contains:
- `metadata.jsonl`: The primary entry point containing labels and image references.
- `[module]/`: Subdirectories containing the actual PNG images.

### Metadata Schema
Each entry in `metadata.jsonl` contains:
- `file_name`: Path to the image file (relative to the split root).
- `labels`: List of semantic labels from the EduGraph Ontology.
- `solution`: Boolean indicating whether the image shows a solved state.

## Label lenses

A lens groups labels about one property of an exercise. The schema 2 catalog in
`label-lenses.json` defines fourteen disjoint families, including separate lenses for
dividend type, divisor type and each role's digit count.

1. Read the catalog and `lens-supervision.json` from the same pinned release. Check both
   SHA-256 digests against `release-manifest.json` under `lensSupervision`.
2. Join each image to exactly one entry in the supervision file's `rows` array by
   `(split, file_name)`. Each entry lists `active_lens_ids`. Question and solution
   images have independent entries. Reject missing or duplicate entries and unknown IDs.
3. Normalize short names such as `ThreeOperands` to full IRIs such as
   `http://edugraph.io/edu/ThreeOperands`. For each active lens, compare the predicted
   and gold sets of catalog members exactly, without expanding ancestors. Every supplied
   family must be active. A prediction never activates a lens.

| Lens in `active_lens_ids` | Gold members | Training and evaluation |
| --- | --- | --- |
| Yes | One or more | Penalize any extra or missing member. |
| Yes | None | Penalize every prediction in this family. |
| No | None | Give no feedback for this family. |

For example, on a direct addition with active `divisorDigits` and no gold divisor,
predicting `SingleDigitDivisor` is an error. On a division whose gold divisor is 4,
that prediction is correct. Keep labels outside the catalog under ordinary supervision.
The dataset checks completeness against the task under
[SPEC-13](https://github.com/christian-bick/edugraph-dataset/blob/main/docs/spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).

## Versioning & Integrity

The dataset version (e.g., `v0.6.0-02`) is strictly tied to the version of the **EduGraph Ontology** it was generated with. This ensures that labels like `http://edugraph.io/edu/ArabicNumerals` have stable, mathematically consistent meanings across all training samples.

Retain both files with training and evaluation artifacts. The catalog's `lens_policy_hash`
identifies membership. The supervision file's `supervision_policy_hash` identifies activation
rules. Both files pin the dataset revision, source commit and ontology package. Schema 2
requires the companion file even when all labels for a particular image are present.
For older schema 1 catalogs, activate families only when a member occurs in gold and use
that revision's membership. Releases without a catalog define no lens policy.

## License

This dataset is released under the **Apache 2.0 License**. Third-party sources retain their own terms.

* Common Core State Standards © Copyright 2010. National Governors Association Center for Best Practices and Council of Chief State School Officers. All rights reserved.
* CCSS metadata uses the Allen Institute for AI’s [Achieve the Core dataset](https://huggingface.co/datasets/allenai/achieve-the-core) under [ODC-By 1.0](https://opendatacommons.org/licenses/by/).
* KMK identifiers and structure come from the [IQB mathematics vocabularies](https://iqb-vocabs.github.io/vokabulare/bildungsstandards.html) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). EduGraph wrote the English summaries. CC0 applies to the vocabulary data only. See the [source inventory](https://github.com/christian-bick/edugraph-dataset/blob/main/docs/plan/iqb/research.md#source-material) for the KMK documents.
* Inter and Roboto Mono are distributed under the SIL Open Font License 1.1.
