# NexusFlow — End-to-End Test Scenarios

**Day:** 19  
**Owner:** Divyansh  
**Responsibility:** Testing and Integration Verification  
**Document status:** Prepared; execution not yet verified

## Purpose
Define full user journeys and evidence collection.

## Preconditions
- Use a local or dedicated test environment, not production.
- Start the backend and database; start frontend for UI scenarios.
- Record actual API base URL, test data, and build/commit SHA before execution.
- Confirm endpoint names and request fields against the running implementation; the project plan lists `/api/devices`, `/api/telemetry`, `/api/rules`, and `/api/alerts`.

## Test cases

| ID | Area / Endpoint | Input or Action | Expected outcome | Actual | Result |
|---|---|---|---|---|---|
| E2E-01 | Happy path | Create device -> create >40 rule -> post 35 -> post 55 -> view alert | Only breached reading should trigger >40 rule | Not run | Not run |
| E2E-02 | Invalid input | Submit invalid telemetry | Error without corrupting data | Not run | Not run |
| E2E-03 | Persistence | Create records -> restart backend -> reload UI | Records remain | Not run | Not run |
| E2E-04 | UI recovery | Disconnect backend -> reconnect | App recovers on refresh | Not run | Not run |
| E2E-05 | Rule boundary | Post 40 for >40 rule | No matching alert | Not run | Not run |

## Execution record
- **Date/time:** Not run
- **Environment / API URL:** To be filled
- **Commit/build tested:** To be filled
- **Executed by:** Divyansh
- **Evidence (Postman response, screenshot, logs):** To be attached after execution
- **Defects / GitHub issues:** None reported in this document; add actual IDs after verification

## Notes
These are planned checks, not claims that the implementation passed. If a feature is not implemented, mark its test **Blocked / Not implemented** rather than **Pass**.
