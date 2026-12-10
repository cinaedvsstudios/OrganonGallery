# Organon Workspace — Google Workspace edition
Local preview/reference installation. The Apps Script edition uses the same Workspace UI, styling and question-state contract as the public Gallery. It reads a configured Google Drive source through google.script.run rather than trying to fetch a restricted cross-origin endpoint from GitHub Pages.

## Files
- Index.html — self-contained, including CSS and JavaScript. Add as an Apps Script HTML file named Index.
- Code.gs — small example read-only hosting adapter. It is not a replacement for every existing Apps Script server; merge with existing functions only after examining the actual deployment.

## Set up
1. Use an organisation-approved Apps Script project and a permitted synthetic state file. Use the Organon project-state.json structure, not an arbitrary JSON example.
2. Add Index.html and the relevant functions from Code.gs. If your script already has doGet, integrate the HTML response into its existing routing instead of defining two conflicting doGet functions.
3. In Apps Script Project Settings → Script properties, set ORGANON_STATE_FILE_ID to the intended file ID. Set ORGANON_STATE_FORMAT to json for an ordinary JSON file, or doc for a native Google Doc containing only JSON text.
4. Review the actual deployment audience and execution identity with your organisation's rules. Prefer execution as the accessing user when supported and appropriate, so Drive permissions apply to that user. Do not make private data public or allow arbitrary filename/file-ID parameters. This adapter reads one configured source and does not write or share Drive files. Apps Script deployment permissions remain responsible for access.
5. Deploy or update the web app, use its /exec URL, open the HTML interface and click Refresh. Check that the intended state is shown and that unauthorised users cannot access it. If the deployment cannot use this permission model, use an approved alternative or native/manual mode.

## Test Gemini editing
Ask Gemini to update a harmless field and increment the revision in the existing synthetic state source. Confirm the original file ID or document is unchanged, and refresh Workspace. If ordinary JSON cannot be updated in place, test the native Google Doc route. The document must contain valid JSON text only, not Markdown code fences or commentary. The AI maintains private project documents separately; Workspace displays the state, and users copy answers back into their AI.

## Shared resources
Use the single public Organon Gallery catalogue and templates:
- https://cinaedvsstudios.github.io/OrganonGallery/
- https://cinaedvsstudios.github.io/OrganonGallery/ai-resources/catalogue.json
No duplicate educational website or resource library. Links to public resources are permitted only where your organisation allows access. The optional Read public catalogue button uses the fixed public catalogue URL through UrlFetchApp. It may require the Apps Script external-request scope and organisation permission. It does not forward project data. If blocked, use the public links if permitted. If external requests are not authorised, omit readOrganonCatalogue from Code.gs; the private-state reader does not depend on it.

## Acceptance still required
Actual Apps Script deployment, google.script.run, same-file/native-document Gemini edits, refresh, intended account permissions, public resource access and dictation are not verified by this reference code. Do not assume a direct JSON preview proves cross-origin access. Typing remains a fallback if browser speech recognition is unavailable or not permitted. No separate Organon sign-in or public endpoint is required.

Documentation: https://developers.google.com/apps-script/guides/html ; https://developers.google.com/apps-script/guides/html/communication ; https://developers.google.com/apps-script/guides/web
