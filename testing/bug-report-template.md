# NexusFlow — Bug Report Template

**Day:** 17  
**Owner:** Divyansh  
**Responsibility:** Testing and Integration Verification  
**Document status:** Prepared; execution not yet verified

## Purpose
Standardize reproducible bug reports and retest evidence.

## Preconditions
- Use a local or dedicated test environment, not production.
- Start the backend and database; start frontend for UI scenarios.
- Record actual API base URL, test data, and build/commit SHA before execution.
- Confirm endpoint names and request fields against the running implementation; the project plan lists `/api/devices`, `/api/telemetry`, `/api/rules`, and `/api/alerts`.

## Test cases

| ID | Area / Endpoint | Input or Action | Expected outcome | Actual | Result |
|---|---|---|---|---|---|
| BUG-EX-01 | Example only | Create >40 rule; post 55; open Alerts | Expected alert visible; actual result must be filled after testing | Not run | Not run |

## Execution record
- **Date/time:** Not run
- **Environment / API URL:** To be filled
- **Commit/build tested:** To be filled
- **Executed by:** Divyansh
- **Evidence (Postman response, screenshot, logs):** To be attached after execution
- **Defects / GitHub issues:** None reported in this document; add actual IDs after verification

## Notes
These are planned checks, not claims that the implementation passed. If a feature is not implemented, mark its test **Blocked / Not implemented** rather than **Pass**.

## Copyable bug report form
**Bug ID:** TBD  
**Title:** TBD  
**Severity / Priority:** TBD  
**Environment and build:** TBD  
**Preconditions:** TBD  
**Steps to reproduce:** 1. TBD 2. TBD 3. TBD  
**Expected result:** TBD  
**Actual result:** TBD  
**Evidence:** screenshot/log/API response TBD  
**Status:** New / In progress / Fixed / Retest / Closed  
**Retest date and outcome:** TBD

## Reporting rules
- Do not create an issue until the defect is reproduced or clearly marked intermittent.
- Remove passwords, tokens, and personal data from evidence.
- Include exact input and expected versus actual behavior.
