# KMK mathematics sources and rights

[Remaining work](README.md) · [Accepted Content snapshot](../../../data/standards/kmk.json) · [Source update procedure](../../harness/standards-explorer.md#kmk-content-source)

## Source material

The [KMK adopts national standards for educational milestones](https://www.kmk.org/bildungsministerkonferenz/bildungsthemen/bildungsstandards.html). The [IQB coordinates their development](https://www.iqb.hu-berlin.de/de/bista/entwicklung/definition/), publishes [controlled vocabularies](https://iqb-vocabs.github.io/vokabulare/bildungsstandards.html) and develops assessments. The Länder implement these standards in their own curricula. A national mapping supports statements about alignment at each milestone. It cannot determine a year-by-year teaching sequence for a particular Land or certify performance on VERA or the Abitur.

| Milestone | KMK text for interpretation | Pinned IQB content scheme | Process or general entries | Demand bands |
|---|---|---|---:|---:|
| Primary, end of grade 4 | [2022, §4](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2022/2022_06_23-Bista-Primarbereich-Mathe.pdf#page=13) | [v10/i1 · 46](https://github.com/iqb-vocabs/v10/blob/fe57380c7453816ee0e214c6c49f595e8f22f4b2/i1_Inhaltsbezogene_Kompetenzen.ttl) | [19](https://github.com/iqb-vocabs/v10/blob/fe57380c7453816ee0e214c6c49f595e8f22f4b2/p1_Prozessbezogene_Kompetenzen.ttl) | [3](https://github.com/iqb-vocabs/v10/blob/fe57380c7453816ee0e214c6c49f595e8f22f4b2/a1_Anforderungsbereiche.ttl) |
| ESA, end of grade 9 | [2022, §4](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2022/2022_06_23-Bista-ESA-MSA-Mathe.pdf#page=15) | [v51/ie · 52](https://github.com/iqb-vocabs/v51/blob/3c87171ab29432dae2cef40edc66890d9f137192/ie_Inhaltsbezogen_ESA.ttl) | [67 shared](https://github.com/iqb-vocabs/v51/blob/3c87171ab29432dae2cef40edc66890d9f137192/p1_Prozessbezogene.ttl) | [3 shared](https://github.com/iqb-vocabs/v51/blob/3c87171ab29432dae2cef40edc66890d9f137192/a1_Anforderungsbereiche.ttl) |
| MSA, end of grade 10 | [2022, §4](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2022/2022_06_23-Bista-ESA-MSA-Mathe.pdf#page=15) | [v51/im · 60](https://github.com/iqb-vocabs/v51/blob/3c87171ab29432dae2cef40edc66890d9f137192/im_Inhaltsbezogen_MSA.ttl) | Same Sek I scheme | Same Sek I scheme |
| AHR, Abitur | [2012, §2.2](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2012/2012_10_18-Bildungsstandards-Mathe-Abi.pdf#page=15) | [v55/l1 · 47](https://github.com/iqb-vocabs/v55/blob/1e985d194d386aaaf93b16158db6de55bcf8c459/l1_Die_mathematischen_Leitideen.ttl) | [40](https://github.com/iqb-vocabs/v55/blob/1e985d194d386aaaf93b16158db6de55bcf8c459/k1_Allgemeinen_Kompetenzen.ttl) | [3](https://github.com/iqb-vocabs/v55/blob/1e985d194d386aaaf93b16158db6de55bcf8c459/a1_Anforderungsbereiche.ttl) |

The ten pinned schemes contain 205 Content entries, 126 process or general entries
and nine demand-band records. ESA and MSA share the lower secondary Processes
and demand-band schemes. The numbers in `v10`, `v51` and `v55` identify vocabulary
groups. Each link pins a specific commit. [IQB proficiency levels](https://www.iqb.hu-berlin.de/de/bista/entwicklung/kompetenzstufenmodelle/)
describe observed performance and cannot be inferred from exercise labels.

The 47 AHR entries include 35 for both course levels and 12 advanced additions. The [KMK allows alternatives](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2012/2012_10_18-Bildungsstandards-Mathe-Abi.pdf#page=15) for matrices versus vector geometry (A1/A2) and parameter estimation versus hypothesis testing (B1/B2). Filter by course level and chosen alternatives before computing coverage for a particular path.

## Rights and attribution

| Material | Practical handling |
|---|---|
| IQB vocabulary data | All ten linked schemes declare IQB as creator and CC0 1.0 in the file. [CC0](https://creativecommons.org/publicdomain/zero/1.0/legalcode.en) covers rights held by the contributor, including database rights and commercial reuse. It imposes no ML-specific restriction or attribution condition. [IQB requests scholarly credit](https://iqb-vocabs.github.io/). Retain source URLs, edition, commit, file digest, license and any changes. |
| KMK documents | Use for interpretation and link to the relevant pages. [KMK’s website terms](https://www.kmk.org/impressum.html) reserve reuse beyond statutory permissions, explicitly mentioning translation and database use. Do not infer a blanket republication right for PDFs, illustrations or separate text from the vocabulary license. |
| IQB examples and exams | Keep [learning tasks, VERA items](https://www.iqb.hu-berlin.de/de/schule/aufgaben/), exam sheets, solutions and rubrics outside the ingest. [IQB describes rights-dependent publication of exam items](https://www.iqb.hu-berlin.de/de/schule/sekundarstufe-ii/abituraufgabenpools/). Generate original exercises. Review any separately licensed exception individually. |
| Existing material | Maintain the [CCSS notice and scope limits](https://www.thecorestandards.org/public-license/) and [Achieve the Core ODC-By attribution](https://huggingface.co/datasets/allenai/achieve-the-core/raw/main/README.md). Keep third-party sources separately identified from the Apache-2.0 software and original synthetic dataset. Keep the repository, explorer and dataset credits aligned. |

IQB labels can closely follow the wording of KMK documents. Keep identifiers,
links, independent English summaries and original exercises. Third-party rights
in a verbatim or translated corpus remain unverified. Confirm them with IQB or
KMK before any such redistribution.

## Source checks for the importer

- **Identifier collisions.** Identical suffixes can mean different things. For example, [ESA f5h](https://w3id.org/iqb/v51/ie/f5h) is arithmetic and [MSA f5h](https://w3id.org/iqb/v51/im/f5h) is arithmetic laws. Keep the complete w3id and edition alongside any short local identifier.
- **Review corrections.** The [Sek I PDF, page 16, footnote 3](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2022/2022_06_23-Bista-ESA-MSA-Mathe.pdf#page=16) records a deletion dated 18 June 2026. Both IQB schemes skip 1.16. Preserve the gap. [IQB MSA 1.17](https://github.com/iqb-vocabs/v51/blob/3c87171ab29432dae2cef40edc66890d9f137192/im_Inhaltsbezogen_MSA.ttl#L96) uses written division as an example where the current PDF refers to written operations. [Primary 1.2.5](https://github.com/iqb-vocabs/v10/blob/fe57380c7453816ee0e214c6c49f595e8f22f4b2/i1_Inhaltsbezogene_Kompetenzen.ttl#L57) contains a stray caret. The [primary PDF on page 13](https://www.kmk.org/fileadmin/Dateien/veroeffentlichungen_beschluesse/2022/2022_06_23-Bista-Primarbereich-Mathe.pdf#page=13) also uses shading to convey cross-links. Record the source location and reason for each editorial correction. Verify these relationships when reviewing the machine-readable hierarchy.

## How to use the crosswalk

The [crosswalk](crosswalk.csv) compares each Content entry with CCSS at the
recorded `repo_revision`. Read `screen` with `rationale`. A close candidate
shares the central action. A partial candidate covers a subtask or differs
in domain, action, context or tools. A gap means the comparison found no clear
CCSS counterpart. Check current builders, capabilities and labels before
choosing any implementation. Only reviewed targets and verified exercises
can establish coverage.

The first six columns identify each entry by stage, edition, strand, source notation and, where applicable, AHR course and alternative. “Both” means the entry applies at both course levels subject to any named alternative. “Advanced” identifies additions. The descriptive strand names are English summaries for this screen. The source identifiers are authoritative for lookup.

- Follow `iqb_uri` and `iqb_source_pinned` to the concept and its Turtle block.
  Keep separate ESA and MSA identities when `identical_esa_wording` is set.
- Search for the candidate definition prefixes if the recorded locations move.
  The [original comparison](https://github.com/christian-bick/edugraph-dataset/blob/9caed2fe39f5300cb552ad8c29e71fea5ebaa799/docs/plan/iqb/research.md#expected-overlap-with-ccss-content)
  preserves the initial overlap estimates.
- On a source revision, compare terminal concepts by full URI, order, parent,
  notation and applicability. Reconcile changes with the [inventory test](../../../src/lib/kmk-source.test.ts)
  and review changed actions and domains individually.
