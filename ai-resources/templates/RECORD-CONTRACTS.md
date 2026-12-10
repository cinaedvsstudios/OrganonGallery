# Organon — reusable record contracts
Draft 0.1 | These are adaptable field conventions, not a mandatory database or schema for every project.

Small projects may use prose and short lists. Use stable IDs and structured tables/JSON when links, repeatable processing or a more detailed plan make them worthwhile. Choose the simplest format supported by the actual AI/storage workflow. Native documents may hold the same information. A Markdown table is sufficient unless machine processing is needed.

| Record | Useful fields | Ownership / relationships |
|---|---|---|
| Requirement | id, deliverable, statement, source, priority if useful, status, acceptance | Detailed requirements or overview; linked by tasks/tests |
| Question | id, topic, text, answer, related choices, state | Initiation record; accepted facts reflected in owning project documents |
| Research item | id, question, reason, source IDs, findings, uncertainty, status | Research module; informs decisions |
| Source | id, location, checked date/version, actual coverage, claim, limitation | Research/source register; source quality depends on purpose |
| Decision | id, date, statement, status, reason/source, affected IDs, supersedes | Decision register or overview; current confirmed choice controls |
| Task | id, expected outcome, requirement references, dependencies, owner if useful, status, evidence/next action | Detailed plan or progress |
| Test/review | id, relevant requirement/task, scenario, expected, actual, environment, status | Validation/feedback |
| Checkpoint | phase, last update, verified work, reviewed/changed, blocker, next action, source locations | Project progress; continuation prompt points to it |
| Workflow | name/id, applicability, inputs, prerequisites, steps, result, recovery, evidence | Selected process module |
| Data record | stable id if needed, field definitions, relationships, provenance, uncertainty | Domain-specific data contract, not one universal object |

IDs may be readable (REQ-001, TASK-001, DEC-001, SRC-001, Q-001) or existing project IDs. Preserve established identities if a title or location changes; distinguish related records from duplicates. If a detailed module is selected, it owns that information; core documents summarize or link it. No compulsory ID scheme for tiny projects.

Statuses should reflect actual meaning: a task may be not started, in progress, blocked, completed, verified/accepted or not applicable; a decision may be proposed, confirmed, deferred or superseded; a test may pass, fail, be blocked or not run. Do not equate proposed or attempted work with completion. A completed task may still await a distinct acceptance step. No invented percentages or automatic acceptance from navigation.

When values are unknown, use a clear unknown/blank/null representation agreed for the format; never invent zero or a value simply to fill a row. Date/time formats and units should be explicit where they matter. Retain appropriate source evidence and original records; evidence needs differ between personal recollection, internal operational work and factual public research. Generated summaries and indexes are not new independent sources.

## Example (fictional)
REQ-001: A printable workshop schedule must fit one page.
DEC-001: Use landscape A4; confirmed.
TASK-001: Create the schedule and export PDF; depends on DEC-001.
TEST-001: Open exported PDF, confirm one page and legible text.
Checkpoint: draft PDF created; print-layout check not run; next action TEST-001.
This example is not real project state and must never be merged into a live project.
