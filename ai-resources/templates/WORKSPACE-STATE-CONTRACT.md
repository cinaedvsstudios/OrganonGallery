# Workspace display and answer exchange — draft 0.1
This is the JSON presentation contract for the optional Workspace; it is not the authoritative project documentation or a database. Include project-state.json when Workspace is selected. Schema version 1 is proposed for initial implementation, not a published API.

## State
- schemaVersion (integer), revision (integer incremented on actual state updates), updatedAt (ISO timestamp or null before first update).
- project: name, short summary, detailLevel, currentPhase (existing phase ID).
- progress: concise summary of actual progress.
- previous: summary, completed[], reviewed[], changed[], next. These reflect actual previous work, not browsing history.
- current: batchId (stable ID for the active question group, null when no questions), summary, questions[] (typically up to five).
- next: summary and dependsOn (describe anticipated next step, not fabricate dependent questions).
- plan: array of phase objects {id,title,status,tasks:[]}. Task object {id,title,status,summary?}. Status values not-started, in-progress, blocked, complete, not-applicable. Complete only on actual evidence; retain separate detailed acceptance if needed.
- research, decisions: arrays of short public-safe display summaries when appropriate; detailed records stay in actual project documents. Omit sensitive information.

Question object: {id, text, help?, options:[{id,label,help?,icon?}], multiple:boolean, allowText:true}. With no options, use free text alone. Allow free-text answers without selecting any option; a user may select choices and add text. IDs are stable across refresh of same active batch; issue new IDs for materially changed questions. No required emoji or fixed option count.

Workspace retains draft answers locally during navigation. Copy one answer batch containing schemaVersion, batchId and answers [{questionId,questionText,selectedOptionIds,selectedLabels,text}]. AI checks it refers to the current batch and question IDs, interprets answers (including free text without options), persists relevant project records, researches when needed and updates next state. If an earlier batch is pasted again, distinguish already recorded answers from genuinely new information; do not automatically reapply older answers or overwrite newer decisions. Use a new batch or question ID when the question meaning changes materially. No browser publication of answers, no auth, no server/database. User may choose native chat instead.

For linked source, AI writes same authorized URL or local file, browser refresh reloads. For manual, use import/paste or updated local file. Preserve last valid view if refresh fails; do not discard unsent answers silently. Public raw JSON contains only explicitly appropriate nonconfidential display data. Unknown or invalid content must not be executed or interpreted as code. Check actual schema and reference IDs on import. Do not claim automatic updates or private URL access if unavailable.

This contract is an initial implementation decision derived from approved UI requirements. Refine during P05 and browser testing; no actual live URL/update test has yet been performed.
