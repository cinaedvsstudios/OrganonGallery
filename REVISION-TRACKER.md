# Gallery revision tracker — incremental online integration
Updated 2026-12-10, 12:40 Berlin.
Owner requested small direct GitHub changes while local desktop access is unavailable. Preserve the current online UI, 70 icons, clipboard copying, gradient chrome, revised navigation and methodology chart. Do not overwrite with stale desktop files. Local basket implementation is known from the conversation, but exact desktop parity must be checked after reconnection.

| ID | Change | Status |
|---|---|---|
| B01 | Expose existing styled template file map for combined ZIP; preserve individual downloads | Committed `f3e97d0`; syntax checked |
| B02 | Add shared free basket state, removal, customised asset snapshots and exact file manifest | Committed `a9b862a`; syntax checked |
| B03 | Add adaptive project prompt and combined ZIP interface, including full path list | Committed `e3d4c42`, `3d0ce46`; UI source ready |
| B04 | Publish basket assets and connect top-bar basket and project prompt routes | Pending |
| B05 | Add design template and element selection controls | Pending |
| B06 | Add icon basket controls, preserving all 70 designs, customisation and PNG copy | Pending |
| B07 | Add AI document and selected framework basket controls | Pending |
| B08 | Update existing help text and navigation links; preserve separate Workspace menu | Pending |
| B09 | Verify source integration, Pages deployment and owner functional review | Pending |
| B10 | Reconcile local v1.3.2 and online changes after desktop reconnects; recover any additional desktop-only edits | Blocked: local access |
| R01–R34 | Remaining visual redesign and course work from private project revision plan | Outstanding; not part of basket transfer |
| R35–R36 | Icon library and gallery | 70 designs online; owner review ongoing |
| R37 | Reuse illustrations with internal animation in training | Outstanding |

Implementation decision: basket.js, basket-ui.js and basket.css are placed in ai-resources/ (already included in Pages output) instead of desktop root files. This avoids changing the existing deployment workflow. The local connector still returned tunnel-client offline on this turn; online code is reconstructed from the prior desktop implementation recorded in conversation, not byte-identical verified copies.

No private project files or account details belong in this public tracker. Keep individual ZIP downloads, existing template packages and source references. No payment or login. No full-library bundle by default. Each completed batch records the relevant commit and distinguishes source checks from browser acceptance. Existing deployment workflow retained.
