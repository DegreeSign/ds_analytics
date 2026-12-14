# ChangeLog

## 1.2.0

- `validIP` accepts empty values and narrows type.

## 1.1.9

- `recordStats` now prefixes a missing leading slash on visit URIs, and stored visits are read under the same normalised URI.

## 1.1.8

- `recordStats` now returns `false` only for a malformed payload, while degraded and storage-rejected visits return `true`.

## 1.1.7

- `recordStats` now returns `false` when the visit is rejected.

## 1.1.3

- `webAnalytics` now passes a `final` flag to the `record` callback on page-dismissal sends.
- `RecordCallback` now exported from the browser bundle.

## 1.1.2

- `StatsDevice` and `StatsEventType` now exported from the browser bundle.

## 1.1.1

- Removed the `durArray` field from `PageTrafficData` and `PageTrafficDataFinal`.

## 1.1.0

- `StatsEventType` converted to an enum and gained an `inview` member; now exported.
- New exported types `StatsTagMetricSet` and `StatsTagMetricSets`.
- `tag` field added to `PageVisitRecord` and `PageVisitPayload`.
- `StatsAnalysisResult` now returns per-tag `clicks` and `inviews` metrics.
- New exported `recordEvent` helper to submit tagged `click` / `inview` events.
- New exported `RecordEventPageViewInput` and `RecordEventInteractionInput` types; `recordEvent` now requires `tag` for `click` / `inview` events.
