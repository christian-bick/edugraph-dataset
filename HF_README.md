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
The repository root contains `label-lenses.json`, the versioned annotation-family catalog for
this dataset revision. The same file is attached to the matching GitHub Release.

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

## Optional label lenses

Load `label-lenses.json` from the same pinned revision as the images and metadata. It contains
twelve disjoint annotation families with their resolved member lists, the lens policy hash,
ontology package provenance, source commit and dataset revision. Members use full IRIs, such as
`http://edugraph.io/edu/ThreeOperands`; metadata uses short names such as `ThreeOperands`, so
normalize these identifiers before comparing them.

Gold-label presence activates a family for supervision. Compare the complete predicted set
within an active family to the complete gold set; missing and extra labels both matter. If no
gold member is present, give neither positive nor negative feedback for that family. Labels
outside the catalog retain their ordinary training and evaluation behavior. Derive activation
from gold annotations, never from the model's predictions. No per-row lens field is needed.

| Gold annotation fragment | Supervision |
| --- | --- |
| `ThreeOperands` | Activate `operandCount`; require the exact gold member set, including any independently justified additional counts. |
| `SingleDigitLargestOperand` | Activate `largestOperandDigits`; this alone does not activate smallest-operand, dividend or divisor widths. |
| No member of `range` | Mask range-family feedback for this example, even if the model predicts a range label. |

These are fragments, not complete example annotations. The dataset-side completeness and
specificity guarantee follows [SPEC-13](https://github.com/christian-bick/edugraph-dataset/blob/main/docs/spec-general.md#spec-13--an-annotated-lens-is-complete-and-precise-coverage-only-requires-its-presence).
Its domain coverage rules decide which lenses the dataset must annotate; they are separate from
per-example supervision. Use the exported members directly instead of rebuilding families from
a different ontology version. Inference may filter output to requested lenses, but training on a
shorter serialized list alone does not guarantee that inactive families receive no feedback.

## Versioning & Integrity

The dataset version (e.g., `v0.6.0-02`) is strictly tied to the version of the **EduGraph Ontology** it was generated with. This ensures that labels like `http://edugraph.io/edu/ArabicNumerals` have stable, mathematically consistent meanings across all training samples.

The catalog's `schema_version`, `catalog.version`, `lens_policy_hash`, `dataset`, `source` and
`ontology` fields make this supervision contract inspectable. Pin the dataset revision and retain
its catalog with training/evaluation artifacts. Older dataset revisions without a catalog do not
implicitly share this policy. The public row schema above remains unchanged.

## License

This dataset is released under the **Apache 2.0 License**. Third-party sources retain their own terms.

* Common Core State Standards © Copyright 2010. National Governors Association Center for Best Practices and Council of Chief State School Officers. All rights reserved.
* CCSS metadata uses the Allen Institute for AI’s [Achieve the Core dataset](https://huggingface.co/datasets/allenai/achieve-the-core) under [ODC-By 1.0](https://opendatacommons.org/licenses/by/).
* KMK identifiers and structure come from the [IQB mathematics vocabularies](https://iqb-vocabs.github.io/vokabulare/bildungsstandards.html) under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). EduGraph wrote the English summaries. CC0 applies to the vocabulary data only. See the [source inventory](https://github.com/christian-bick/edugraph-dataset/blob/main/docs/plan/iqb/research.md#source-material) for the KMK documents.
* Inter and Roboto Mono are distributed under the SIL Open Font License 1.1.
