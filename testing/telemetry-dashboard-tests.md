# NexusFlow — Telemetry Dashboard UI Tests

**Day:** 14  
**Owner:** Divyansh  
**Responsibility:** Testing and Integration Verification  
**Document status:** Prepared; execution not yet verified

## Purpose
Check sensor history presentation and live-data consistency.

## Preconditions
- Use a local or dedicated test environment, not production.
- Start the backend and database; start frontend for UI scenarios.
- Record actual API base URL, test data, and build/commit SHA before execution.
- Confirm endpoint names and request fields against the running implementation; the project plan lists `/api/devices`, `/api/telemetry`, `/api/rules`, and `/api/alerts`.

## Test cases

| ID | Area / Endpoint | Input or Action | Expected outcome | Actual | Result |
|---|---|---|---|---|---|
| TU-01 | Telemetry page | Open with no readings | Empty state | Not run | Not run |
| TU-02 | Telemetry page | Submit 35-degree reading | 35 displayed after refresh | Not run | Not run |
| TU-03 | Telemetry page | Submit 55-degree reading | 55 displayed after refresh | Not run | Not run |
| TU-04 | Telemetry page | Multiple readings | Chronological order documented | Not run | Not run |
| TU-05 | Telemetry page | Invalid/missing timestamp | Graceful fallback | Not run | Not run |
| TU-06 | Telemetry page | Mobile viewport | No clipped key information | Not run | Not run |

## Execution record
- **Date/time:** Not run
- **Environment / API URL:** To be filled
- **Commit/build tested:** To be filled
- **Executed by:** Divyansh
- **Evidence (Postman response, screenshot, logs):** To be attached after execution
- **Defects / GitHub issues:** None reported in this document; add actual IDs after verification

## Notes
These are planned checks, not claims that the implementation passed. If a feature is not implemented, mark its test **Blocked / Not implemented** rather than **Pass**.
