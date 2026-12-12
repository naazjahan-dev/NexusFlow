# NexusFlow — Device Management UI Tests

**Day:** 13  
**Owner:** Divyansh  
**Responsibility:** Testing and Integration Verification  
**Document status:** Prepared; execution not yet verified

## Purpose
Verify device forms, list presentation, and feedback.

## Preconditions
- Use a local or dedicated test environment, not production.
- Start the backend and database; start frontend for UI scenarios.
- Record actual API base URL, test data, and build/commit SHA before execution.
- Confirm endpoint names and request fields against the running implementation; the project plan lists `/api/devices`, `/api/telemetry`, `/api/rules`, and `/api/alerts`.

## Test cases

| ID | Area / Endpoint | Input or Action | Expected outcome | Actual | Result |
|---|---|---|---|---|---|
| DU-01 | Devices page | Navigate from sidebar | Page loads | Not run | Not run |
| DU-02 | Add device form | Enter valid details | Success feedback and new row | Not run | Not run |
| DU-03 | Add device form | Submit empty required fields | Visible validation | Not run | Not run |
| DU-04 | Device list | Refresh page | Persisted device still shown | Not run | Not run |
| DU-05 | Device list | Long device name | Layout remains usable | Not run | Not run |
| DU-06 | Device page | Backend unavailable | Error message shown | Not run | Not run |

## Execution record
- **Date/time:** Not run
- **Environment / API URL:** To be filled
- **Commit/build tested:** To be filled
- **Executed by:** Divyansh
- **Evidence (Postman response, screenshot, logs):** To be attached after execution
- **Defects / GitHub issues:** None reported in this document; add actual IDs after verification

## Notes
These are planned checks, not claims that the implementation passed. If a feature is not implemented, mark its test **Blocked / Not implemented** rather than **Pass**.
