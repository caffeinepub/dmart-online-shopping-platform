# Specification

## Summary
**Goal:** Prevent anonymous browsing from getting stuck in a persistent “Unable to load data” state by adding bounded retries, consistent catalog recovery, and a lightweight catalog status API.

**Planned changes:**
- Add React Query retry configuration for anonymous categories/products fetches on Home and Products pages, with a bounded number of attempts and a generic error + Retry action when exhausted.
- Apply the existing catalog recovery flow consistently to anonymous browsing entry points (at minimum Home and Products): attempt recovery (bootstrap + refetch) before showing a persistent error UI, and auto-clear errors on success.
- Add a backend public query for catalog status/counts (e.g., categories/products counts) and use it in frontend recovery logic to decide when to trigger bootstrap and to make retries smarter without exposing technical errors.

**User-visible outcome:** Logged-out users can load Home and Products reliably after fresh deploys/transient failures; the app auto-retries and recovers the catalog before showing a generic error with a Retry button if it still can’t load.
