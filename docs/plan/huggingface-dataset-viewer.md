# Hugging Face Dataset Viewer

**Deferred.** The hosted row browser and image previews are affected. Direct dataset downloads
worked during the investigation, so this is a non-blocking release follow-up.

## Findings from December 5, 2026

- The Viewer failure was reported for `v0.37.0-02` and reproduced on `v0.37.0-03` at
  Hugging Face revision `09f592a3068b9ca3b086c260299d90e3abad1b12`. The first affected
  release is unknown. [Immutable dataset revision](https://huggingface.co/datasets/christian-bick/edugraph-exercises/tree/09f592a3068b9ca3b086c260299d90e3abad1b12)
- The dataset card maps the `default` configuration to `train/**` and `validation/**`.
  The same mapping was present in `v0.37.0-02` and `v0.31.0-01`.
  The Viewer recognized both ImageFolder splits and generated Parquet for all 3,982 train
  rows and 902 validation rows. The train `/first-rows` request worked, and validation returned
  a retry response. The exported paths, labels and solution flags matched the released metadata.
  [Viewer config guide](https://huggingface.co/docs/hub/datasets-viewer-configure) ·
  [Live Viewer Parquet index](https://datasets-server.huggingface.co/parquet?dataset=christian-bick%2Fedugraph-exercises)
- In all 4,884 Parquet rows, `image.bytes` was null and `image.path` pointed to a
  revision-pinned PNG. The first, middle and last PNG from each split downloaded directly
  with HTTP 200 and matched the released bytes. The Viewer `/rows` endpoint returned HTTP
  500 for those same six rows with `TransformRowsProcessingError`. The traceback reached
  `HfFileSystem._read_xet` while opening the PNG and ended with `Permission denied (os error 13)`.
  [Live example row request](https://datasets-server.huggingface.co/rows?dataset=christian-bick%2Fedugraph-exercises&config=default&split=train&offset=0&length=1)
- The evidence points to the Viewer's per-image fetch. The underlying permission cause
  remains unknown. A similar report was closed as completed, and EduGraph still reproduced
  the error at the time of this investigation. [Dataset Viewer #3476](https://github.com/huggingface/dataset-viewer/issues/3476)

Parquet and Xet serve different purposes. Parquet packages rows in a columnar file, and
Xet is the Hub storage backend for files including Parquet. The automatic Parquet export
contains PNG references, which the Viewer fetches when opening images. Native Parquet with
embedded image bytes would bypass that particular fetch. It remains an untested workaround
for EduGraph.
[Hugging Face image format guide](https://huggingface.co/docs/hub/en/datasets-image#parquet-format) ·
[Parquet optimization for Xet](https://huggingface.co/docs/hub/datasets-pyarrow#leverage-xet-deduplication-for-parquet)

## Revalidate later

1. Record the date and served dataset revision. Open the hosted Viewer for both splits of
   the latest release. Confirm rows and PNG previews load, including when paging.
2. If a split fails, compare `/splits`, `/parquet`, `/first-rows` and `/rows`. Sample the
   same rows by downloading their PNGs directly from the pinned revision. Save the error
   code and traceback alongside the comparison.
3. If both splits work, record the result and close this follow-up. If the same error
   persists and previews become important, use the direct-versus-Viewer comparison for an
   upstream report. A small staging dataset with embedded PNGs can test the Parquet
   workaround before considering a release change.
