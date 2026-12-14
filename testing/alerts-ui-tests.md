# NexusFlow — Alerts Interface UI Tests

**Day:** 15  
**Owner:** Divyansh  
**Responsibility:** Testing and Integration Verification  
**Document status:** Prepared; execution not yet verified

## Purpose
Validate how alert records appear and how failures are handled.

## Preconditions
- Use a local or dedicated test environment, not production.
- Start the backend and database; start frontend for UI scenarios.
- Record actual API base URL, test data, and build/commit SHA before execution.
- Confirm endpoint names and request fields against the running implementation; the project plan lists `/api/devices`, `/api/telemetry`, `/api/rules`, and `/api/alerts`.

## Test cases

| ID | Area / Endpoint | Input or Action | Expected outcome | Actual | Result |
|---|---|---|---|---|---|
| AU-01 | Alerts page | No alerts | Clear empty state | Not run | Not run |
| AU-02 | Alerts page | Create threshold breach | New alert visible after refresh | Not run | Not run |
| AU-03 | Alerts page | Long rule/device names | Readable without overlap | Not run | Not run |
| AU-04 | Alerts page | Multiple alerts | Distinct rows/cards | Not run | Not run |
| AU-05 | Alerts page | Backend error | Clear error feedback | Not run | Not run |
| AU-06 | Alerts page | Keyboard navigation | Accessible focus order | Not run | Not run |

## Execution record
- **Date/time:** Not run
- **Environment / API URL:** To be filled
- **Commit/build tested:** To be filled
- **Executed by:** Divyansh
- **Evidence (Postman response, screenshot, logs):** To be attached after execution
- **Defects / GitHub issues:** None reported in this document; add actual IDs after verification

## Notes
These are planned checks, not claims that the implementation passed. If a feature is not implemented, mark its test **Blocked / Not implemented** rather than **Pass**.
