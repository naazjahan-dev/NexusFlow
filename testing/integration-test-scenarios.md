# NexusFlow — API Integration Scenarios

**Day:** 16  
**Owner:** Divyansh  
**Responsibility:** Testing and Integration Verification  
**Document status:** Prepared; execution not yet verified

## Purpose
Verify cross-module data flow from device to alert.

## Preconditions
- Use a local or dedicated test environment, not production.
- Start the backend and database; start frontend for UI scenarios.
- Record actual API base URL, test data, and build/commit SHA before execution.
- Confirm endpoint names and request fields against the running implementation; the project plan lists `/api/devices`, `/api/telemetry`, `/api/rules`, and `/api/alerts`.

## Test cases

| ID | Area / Endpoint | Input or Action | Expected outcome | Actual | Result |
|---|---|---|---|---|---|
| INT-01 | Device -> Telemetry | Create device then post reading | Reading associated with device | Not run | Not run |
| INT-02 | Rule -> Telemetry | Create >40 rule then post 35 | No matching alert | Not run | Not run |
| INT-03 | Rule -> Telemetry -> Alert | Post 55 with >40 enabled | Matching alert appears | Not run | Not run |
| INT-04 | Backend -> Frontend | Reload after API writes | New records displayed | Not run | Not run |
| INT-05 | Database persistence | Restart backend then fetch | Records remain | Not run | Not run |
| INT-06 | Invalid reference | Post telemetry for unknown device | Document validation behavior | Not run | Not run |

## Execution record
- **Date/time:** Not run
- **Environment / API URL:** To be filled
- **Commit/build tested:** To be filled
- **Executed by:** Divyansh
- **Evidence (Postman response, screenshot, logs):** To be attached after execution
- **Defects / GitHub issues:** None reported in this document; add actual IDs after verification

## Notes
These are planned checks, not claims that the implementation passed. If a feature is not implemented, mark its test **Blocked / Not implemented** rather than **Pass**.
