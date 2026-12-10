# Organon — pre-planning setup guidance
Draft 0.1. Render only instructions for the chosen AI, account, storage and interaction. The choices in SELECTION-RULES.json are candidates, not universal account entitlements. Already completed steps can be skipped. Organon itself does not ask users to sign in or provide credentials.

## AI account and connector
Use the account selected in the wizard. If the user does not yet have it, direct them to the official service: https://chatgpt.com/ ; https://gemini.google.com/ ; https://claude.ai/ ; https://grok.com/ ; https://www.perplexity.ai/ ; https://copilot.microsoft.com/ ; https://chat.deepseek.com/. For Other AI use its actual service. Do not recommend a paid account solely to follow this framework.

Open the chosen AI's settings or connector/app area, select the relevant storage provider if available, sign in with the intended personal or approved work account, grant the appropriate folder/repository permissions. Interface labels change; use the actual account's current UI and official guidance if needed. Do not sign in via Organon Gallery. Existing connections may already work. Confirm actual read/write tools before relying on them.

## GitHub
1. If needed register at https://github.com/signup (free account sufficient for a repository).
2. Create the project repository at https://github.com/new. The user creates it; the standard ChatGPT GitHub tool inventory tested did not expose create-repository or visibility-changing actions.
3. Choose private for confidential documents. For linked Workspace, use a public repository or separate public repository containing only explicitly suitable nonconfidential presentation JSON. Do not make private project documents public merely to enable the viewer. If private project state cannot safely be displayed, use manual/local or native.
4. Connect GitHub in the selected AI and authorize access to the relevant repository; use the correct account. ChatGPT Paid is the preferred GitHub candidate where write tools exist. Free ordinary ChatGPT uses the approved manual default.
5. AI reads actual repository and verifies relevant file creation/update, then creates project files within agreed scope. A linked raw URL uses the actual owner/repo/branch/path, e.g. https://raw.githubusercontent.com/USERNAME/REPOSITORY/main/project-state.json. No GitHub Pages required. Test actual browser retrieval after updating same path; do not claim stable fresh access from URL shape alone.

## Google Drive
1. Use existing personal or approved work Google account; if needed https://accounts.google.com/signup. Open https://drive.google.com/.
2. Create/select project folder. Connect Drive or native Workspace access in the AI if available.
3. Verify current capabilities, including edit of existing native Google Docs if supported. Native document links can remain stable while arbitrary raw Markdown/JSON overwrite is unavailable. Use native documents when appropriate; record actual locations in manifest.
4. Native conversation or manual Workspace updates are valid. Ordinary share links are not assumed browser-readable raw JSON. Do not bypass work-account restrictions.

## OneDrive
1. Use/create Microsoft account at https://account.microsoft.com/; open https://onedrive.live.com/.
2. Create/select project folder. Connect the available Microsoft/OneDrive integration inside the chosen AI; corporate access may require administrator permission.
3. Verify actual existing-document editing and supported formats. Claude OneDrive is a promising candidate even for Free, and eligible Microsoft Copilot paid/corporate native Office editing is documented, but actual account access must be checked.
4. Native/manual Workspace routes only in initial wizard. Do not assume a public raw JSON link or arbitrary JSON overwrite.

## Dropbox
1. If needed register for Dropbox Basic at https://www.dropbox.com/basic; connect Dropbox within the selected compatible AI.
2. Create/select the project folder. Check actual read, create and update capabilities.
3. Standard connectors tested on ChatGPT Free/Plus and Gemini Free could read/create but not overwrite an existing ordinary file. A Plus delete/recreate test preserved path but changed identity and broke prior sharing link. Use for references/outputs with manual canonical replacement or a separately verified non-destructive update. Do not automatically delete files or treat a path as a stable shared URL.
4. No automatic linked Workspace for this route. If document updates cannot be maintained reliably, use the canonical local manual route or another available provider.

## Native Claude documents / other approved cloud
Only show this route for the corresponding candidate. Use existing editable documents or approved storage if available. Verify actual persistent edit and retrieval in a new conversation, relevant formats and authorization. Record stable links or actual paths. If no suitable writer, choose native chat with manual documents instead. No extra storage subscriptions required.

## Local computer — direct
Use the supported local AI tool in the user's environment; select the intended project folder and grant actual permission. Do not confuse a temporary cloud sandbox with the user's computer. Check actual file read/write/readback. If using linked Workspace, test supported local file selection and reread after external update; otherwise use manual imports. No external storage account required.

## Local computer — manual
Create a project folder on your computer. Download the selected package and extract it there. Upload the package or relevant current files to the AI. Ask the AI to return complete changed files/ZIP, or copyable text if files cannot be produced. Save them over the corresponding local files; preserve unaffected documents. Use the updated continuation prompt and latest files in a new chat. Workspace can import/paste the new JSON or reread a local file where supported. No connector or additional account required.

## Verify and record
Use CAPABILITY-ASSESSMENT to record the actual route, file locations, supported formats and limitations. When useful, create a harmless sample in the intended storage and update/read it back; avoid unnecessary test files if capabilities are established. Only linked Workspace requires actual same-file state update and actual browser refresh at the stable URL or supported file handle. If a previously working connection initially fails, recheck tools and retry a read; reconcile uncertain writes first. Avoid unnecessary paid actions.

Native chat remains usable even if Workspace linking fails. Manual Workspace is optional and receives valid JSON by import/paste. Keep private answers local until intentionally supplied to the AI; never publish credentials or confidential project state. Proceed to discovery when a practical route is established; unresolved irrelevant connector features need not block the project.

## Previously researched evidence (for maintainers/AI; not all users need these links)
Provider availability varies by account, region and surface. The initial matrix reflects research and account-specific tests through 9 December 2026; recheck current official guidance before publishing capability claims.
- ChatGPT connected apps: https://help.openai.com/en/articles/11487775-connected-apps-in-chatgpt ; standard GitHub documentation: https://help.openai.com/en/articles/11145903-connecting-github-to-chatgpt . Actual connected paid configuration exposed repository file writes even though general help describes reading. No universal entitlement.
- Gemini: https://support.google.com/gemini/answer/14184041 ; https://support.google.com/gemini/answer/14959807 .
- Claude Microsoft 365: https://support.claude.com/en/articles/15183774-connect-to-microsoft-365 .
- Grok connectors: https://docs.grok.com/grok/connectors ; Drive: https://docs.grok.com/grok/connectors/google-drive .
- Perplexity Computer: https://www.perplexity.ai/products/computer .
- Copilot: https://learn.microsoft.com/en-us/microsoft-365/copilot/cowork .
- Dropbox ChatGPT integration: https://help.dropbox.com/integrations/chatGPT-app ; Gemini: https://help.dropbox.com/integrations/gemini-app .
These references document possibilities, not successful setup for a particular user. No connector write support is established simply by provider or subscription name.
