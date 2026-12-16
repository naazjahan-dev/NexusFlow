# NexusFlow — Regression Test Checklist

**Day:** 18  
**Owner:** Divyansh  
**Responsibility:** Testing and Integration Verification  
**Document status:** Prepared; execution not yet verified

## Purpose
Retest core flows after backend or frontend changes.

## Preconditions
- Use a local or dedicated test environment, not production.
- Start the backend and database; start frontend for UI scenarios.
- Record actual API base URL, test data, and build/commit SHA before execution.
- Confirm endpoint names and request fields against the running implementation; the project plan lists `/api/devices`, `/api/telemetry`, `/api/rules`, and `/api/alerts`.

## Test cases

| ID | Area / Endpoint | Input or Action | Expected outcome | Actual | Result |
|---|---|---|---|---|---|
| REG-01 | Devices | Create and list device | No regression | Not run | Not run |
| REG-02 | Telemetry | Post and fetch 35 | No regression | Not run | Not run |
| REG-03 | Rules | Create >40 rule | No regression | Not run | Not run |
| REG-04 | Alerts | Post 55 after enabled rule | Alert flow works | Not run | Not run |
| REG-05 | Frontend | Navigate all main pages | No broken routes | Not run | Not run |
| REG-06 | Errors | Invalid JSON or fields | No server crash | Not run | Not run |
| REG-07 | Persistence | Restart service and reload | Existing records retained | Not run | Not run |

## Execution record
- **Date/time:** Not run
- **Environment / API URL:** To be filled
- **Commit/build tested:** To be filled
- **Executed by:** Divyansh
- **Evidence (Postman response, screenshot, logs):** To be attached after execution
- **Defects / GitHub issues:** None reported in this document; add actual IDs after verification

## Notes
These are planned checks, not claims that the implementation passed. If a feature is not implemented, mark its test **Blocked / Not implemented** rather than **Pass**.
