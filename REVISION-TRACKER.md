# Gallery revision tracker — incremental online integration
Updated 2026-12-10, 18:11 Berlin.
Owner requested small direct GitHub changes while local desktop access is unavailable. Preserve the current online UI, 70 icons, clipboard copying, gradient chrome, revised navigation and methodology chart. Do not overwrite with stale desktop files. Owner decision (10 December): remote main is authoritative; abandoned local changes must not be merged back. Verify the local repository and replace its abandoned tracked changes with the remote revision when local access returns.

| ID | Change | Status |
|---|---|---|
| B01 | Expose existing styled template file map for combined ZIP; preserve individual downloads | Committed `f3e97d0`; syntax checked |
| B02 | Add shared free basket state, removal, customised asset snapshots and exact file manifest | Committed `a9b862a`; syntax checked |
| B03 | Add adaptive project prompt and combined ZIP interface, including full path list | Committed `e3d4c42`, `3d0ce46`; UI source ready |
| B04 | Publish basket assets and connect top-bar basket and project prompt routes | Committed `2e96fcd`, `e59fe42`, `ee4c556`; routes and assets checked |
| B05 | Add design template and element selection controls | Committed `ef4918e`; design and element controls connected |
| B06 | Add icon basket controls, preserving all 70 designs, customisation and PNG copy | Committed `a4715b5`, `5d8408d`; all 70 icons and PNG copy preserved |
| B07 | Add AI document and selected framework basket controls | Committed `a000ee2`; individual documents and configured frameworks connected |
| B08 | Update existing help text and navigation links; preserve separate Workspace menu | Committed `f2cb3fb`; help updated, online menu and gradient retained |
| B09 | Verify source integration, Pages deployment and owner functional review | Source checks and Pages deployment passed (run 48538766596); owner review pending |
| B10 | Replace abandoned local changes with authoritative remote main; verify correct repository and matching HEAD before further local edits | Approved; pending local reconnection |
| R01–R34 | Remaining visual redesign and course work from private project revision plan | Outstanding; not part of basket transfer |
| R35–R36 | Icon library and gallery | 70 designs online; owner review ongoing |
| R37 | Reuse canonical Template Icons in informational pages and training | Committed `21b2700`, `66a1c43`, `df7caf0`, `ee06d12`, `2d05e0d`, `732b079`; source checked; visual acceptance pending |
| M01 | Mobile-only off-screen sidebar, left-edge handle, close on navigation/outside tap | Committed `05f3f2a`, `986a95a`; syntax checked; mobile review pending |
| I01 | Compact icon colour controls plus shared Gallery palette dropdown | Committed `f2551a6`, `603a3ea`, `0344123`; 21 shared palettes and 70 icons; visual review pending |
| B11 | Basket visual redesign: package summary, prompt and downloads left; grouped selected assets right | Committed `25e98ae`, `28a0f70`; syntax and integration anchors checked; visual review pending |
| F01 | AI template favourites and shared Saved templates directly below Getting started; menu dividers | Committed `e2ddb9e`, `71204fe`, `96469b4`; syntax and source checks passed; browser review pending |
| N01 | One Templates group: All templates includes 53 designs/elements, 17 AI documents and 70 icons; remaining tools in Project Resources | Committed `5c18793`, `5d95938`; source checked |
| N02 | AI-readable JSON catalogue downloads directly | Committed `596e0f6`; download attribute verified |
| N03 | Updated top-right help content | Committed `30ef983` |
| N04 | Same-height top-bar controls, including basket, theme and help | Committed `5463cab`; visual review pending |
| N05 | Colour, gradients and hierarchy for What is Organon?, Recommended courses, Project prompt and Workspace; separate Workspace launch | Committed `596e0f6`, `5463cab`, `6a94fd6`, `5e7976e`, `9601dc9`, `82ad9f8`, `3b31243`; source checks passed; visual review pending |
| N06 | Distinct bordered Workspace and Project prompt sidebar buttons, blue and teal gradient fills | Committed `c6d0c13`; visual review pending |
| R38 | Framework wizard provider icons, account emphasis, differentiated environment and package gradients; Proven solutions and Getting started card grids | Committed `6638ae3`, `639839f`; source readback checked; browser visual acceptance pending |
| R39 | Workflow gallery 3×2; faceted animated Double Diamond; site illustration motion; Project Prompt gradients and full-width output | Committed `f693de1`, `85f4838`, `2f6ebd8`, `66d38f4`, `1084f68`, `157f255`, `2e3aad0`; source checks passed; visual acceptance pending |
| R40 | Clarify Project Prompt labels and add shared descriptive hover tooltips to Gallery and standalone Workspace | Committed `2d9f940`, `5b62ac7`, `0c1a84f`, `4275773`; source checked; browser acceptance pending |
| R41 | What is Organon? — practice-derived origins, seven phases, eight principles and adaptable approach | Committed `a9d00c2`, `05d49e2`, `38df9cf`; source checked; visual acceptance pending |

Implementation decision: basket.js, basket-ui.js and basket.css are placed in ai-resources/ (already included in Pages output) instead of desktop root files. This avoids changing the existing deployment workflow. The local connector still returned tunnel-client offline on this turn; online code is reconstructed from the prior desktop implementation recorded in conversation, not byte-identical verified copies.

No private project files or account details belong in this public tracker. Keep individual ZIP downloads, existing template packages and source references. No payment or login. No full-library bundle by default. Each completed batch records the relevant commit and distinguishes source checks from browser acceptance. Existing deployment workflow retained.

## Review the transferred basket features
- [Basket](https://cinaedvsstudios.github.io/OrganonGallery/#basket)
- [Project prompt](https://cinaedvsstudios.github.io/OrganonGallery/#project-prompt)
- [Design templates](https://cinaedvsstudios.github.io/OrganonGallery/#design-templates)
- [Template Icons](https://cinaedvsstudios.github.io/OrganonGallery/#template-icons)
- [AI framework wizard](https://cinaedvsstudios.github.io/OrganonGallery/#ai-wizard)

Source readback confirms all seven inspected JS files parse, the asset loading order, existing shared ZIP wrapper, both basket routes, all five asset types, exact same-file-map prompt generation, 70 SVGs in seven groups of ten, five-across CSS, original transparent PNG Copy action, methodology chart and existing Pages public-directory inclusion. No new automated browser testing was added; existing repository CI is unchanged. Owner acceptance remains outstanding: add a design, element and several icons with differing settings; remove one; reload; choose presentation; compare the copied prompt against the extracted combined ZIP, and try individual downloads and AI framework selections. Desktop-only version/other edits cannot be fully audited while tunnel is offline. Do not copy stale local files over these remote changes.

I01 uses palettes.js directly in both icon gallery entry points. Icon primary/accent/neutral map to the shared primary/secondary/tertiary roles respectively. Manual edits mark the palette Custom. Light/dark switches retain selected preset or custom role colours, while Organon default follows the theme. Reset restores the theme default. Existing icon SVG generation, copying and basket snapshot paths are retained. Verified 2940 SVG generation combinations in source evaluation, not browser rendering. Local merge remains outstanding.

B11 is a presentation-only change. Existing basket storage, removal, prompt generation, exact file list and ZIP download handlers are preserved. Distinct soft gradient panels, summary tiles and a clearer primary download button replace the flat layout. On narrow screens the two columns stack. Desktop merge and browser acceptance remain outstanding.

F01 preserves the existing organon-saved localStorage key and existing design favourites. AI module IDs use the ai-template/ namespace to avoid collisions. Both kinds appear in the Saved templates collection and contribute to its count. Saved AI cards retain Read, Markdown download and basket actions. The dedicated #saved-templates route can be opened directly. Horizontal dividers separate Saved templates and the groups on both sides of AI Templates. Review actual save/unsave, reload, combined count and mobile drawer before acceptance.

N01 interprets All templates literally as all 140 individual downloadable assets. AI template cards retain favourite, read, download and basket actions. Icon cards open the specific illustration in the existing customisation gallery. N05 preserves the existing methodology data and project prompt logic; Workspace opens in a separate tab and its standalone and Google-edition styles match. Header controls share a 40px height; button widths follow their labels. Source readback confirms all counts, JSON link, direct icon route, help copy, scoped styling and generated Google package parity. Actual browser acceptance and desktop merge remain outstanding. This refinement does not complete the entire private R01–R34 visual/course plan.

R37 uses the existing 70-icon library rather than new artwork. The semantic placement map references 47 existing illustrations; all IDs resolve. All 45 course slide headings have an illustration (two use the general learning artwork); all 117 existing flow/grid nodes have specific artwork mappings. Lesson illustrations use the library's internal animation mode; ordinary resource pages are static. Added placements cover Getting started, methodology, AI template cards and documents, wizard outcomes/modules, solution details, workflow gallery, recommended courses, course catalogue, basket/project prompt, help and standalone Workspace. The downloadable Google Workspace edition embeds the relevant canonical geometry and renderer, with no external asset dependency; generated package matches its Index.html. Existing text, charts, controls and saved project records were retained. Source syntax and mapping checks passed, but browser visual review and desktop reconciliation remain outstanding. This does not constitute completion of the full lesson redesign backlog.


R38 adds eight local provider-specific illustrative marks (not official logo assets), a highlighted account-type group, distinct blue/teal/violet environment panels with shadows, and gradients on one-time preparation and selected package. Outcome controls and selection/package handlers remain unchanged. Proven solutions uses three columns on wide screens, two on narrower screens, and expands the selected solution across the grid for reading. Getting started retains six cards in two rows of three, with compact mobile spacing and equal-width actions. Source readback checked all anchors and six cards; JavaScript parse: passed. Browser acceptance and desktop reconciliation remain outstanding.


R39 preserves the six Workflow Gallery use cases and all module links; sets three columns with compact mobile spacing. Double Diamond retains its four phase labels and two explanatory captions, with faceted blue/teal diamonds, downward arrows and moving signal dots. Canonical on-site illustrations now use their existing internal motion on informational pages, All templates, icon gallery and standalone Workspace placements. Provider illustrations pulse; reduced-motion preferences are respected. PNG/SVG and basket exports remain static. Project Prompt now has Desired result left, Selected assets right, and Your generated prompt across both columns beneath; narrower screens stack in that order. Distinct blue, teal and violet gradients and coloured actions are scoped to Project Prompt, leaving the ordinary basket unchanged. Five JavaScript files parse; CSS balance, layout anchors and static export paths checked. Actual rendered browser appearance and local reconciliation remain outstanding.


R40 changes only the presentation of prompt choices; all existing stored values and prompt-generation logic are retained. The seven desired-result choices and the conditional design, element, illustration and framework choices have explicit explanatory title tooltips. Shared tooltips.js supplies native hover descriptions for sidebar categories/routes, collapsible sections, buttons, links, input controls, favourites, basket actions, template controls, icon customisation, courses and standalone Workspace, including dynamically rendered controls. Existing authored title attributes are retained. Source syntax and integration checks passed. Embedded example templates and the downloadable Google Workspace package were not modified; exhaustive rendered hover verification and desktop reconciliation remain outstanding.


R41 integrates the owner-supplied methodology description at the top of What is Organon? and revises Hybrid by design to distinguish the practical origins of Organon from subsequent benchmarking against HERMES, Double Diamond, Agile and Lean Startup. The 18-month retrospective is described without inventing a project count. All seven phase descriptions and eight principles are included, with existing animated illustrations for the four new section headings and responsive list layouts. Existing research, diagrams, citations, methodology chart data and chart handlers are retained. JavaScript syntax and source readback passed; rendered browser acceptance and local reconciliation remain outstanding.


## Approved refinement backlog — 10 December 2026

| ID | Owner-approved task | Status |
|---|---|---|
| R42 | Default to Getting started; add three prominent entry points: start a project, create something, learn about AI; explain free/no Organon account | Implemented; source checks passed, browser acceptance pending |
| R43 | Align methodology descriptions across site and downloadable materials: practice-derived origins; retain HERMES, Double Diamond, Agile and Lean Startup comparisons as subsequent benchmarking. Add animated original seven-phase Organon lifecycle diagram, including iteration | Implemented; source checks passed, browser acceptance pending |
| R44 | Improve Quick/Guided/Advanced audience descriptions; restore non-restrictive wizard progress indicator | Implemented; source checks passed, browser acceptance pending |
| R45 | Add clear post-download guidance: ZIP, chosen AI, upload/extract, copy prompt, start project | Implemented; source checks passed, browser acceptance pending |
| R46 | Use Organon Gallery itself as the real example of Organon in practice, not an invented additional project; document only supported facts | Implemented; source checks passed, browser acceptance pending |
| R47 | Remember wizard selections and unsent Workspace answers; clear basket; explain recommended package contents; improve template sorting/filtering, related assets, download size estimate and shareable template links | Implemented; source checks passed, browser acceptance pending |
| R48 | Expand the AI-readable index to the whole Gallery, with asset identifiers, links, capabilities and framework-selection instructions so an AI with an existing outline can recommend resources without manually running the wizard | Implemented; source checks passed, browser acceptance pending |
| R49 | Review learning resources with owner before substantive course redesign | Deferred pending owner review |
| R50 | Public identity, licensing, versioning and release presentation | Proposed, not approved for implementation yet |
| B10 | Remote main supersedes abandoned local changes; inspect local state on reconnection and reset to verified remote main, not merge | Pending local reconnection |

Do not invent a project count, alter the established methodology comparisons, add mandatory workflow gates, or represent unverified course or connector functionality as accepted. Continue only the approved items above; source checks do not substitute for browser acceptance.


### R42–R48 implementation checkpoint

- R42: `2d9bde7`, `7be0d5f`, `5f29e34`, `729ca74`: Getting started is the default route, retaining explicit deep links. Three entry cards and free/no-account guidance precede the existing six cards.
- R43: `7be0d5f`, `5f29e34`, `42ef2c1`: original seven-phase animated lifecycle and iteration strip, practice-derived origin language in Getting started and the existing relevant course explanation. Existing comparisons, Double Diamond diagram, references and research retained. No broader course rewrite.
- R44: `7be0d5f`, `5f29e34`: four-step non-restrictive progress display and audience-oriented guidance descriptions.
- R45: `7be0d5f`, `2fc6d68`, `2a4b4b5`: next-step instructions for framework, basket and Project Prompt; copyable framework prompt.
- R46: `7be0d5f`: real Gallery example in methodology page, explicitly an evolving project rather than a completed fictional case study.
- R47: `7be0d5f`, `f613170`, `2fc6d68`, `9e15dff`, `c894e78`, `392e88d`, `77a87f1`, `9eef6d2`, `a3aba92`: wizard state, scoped browser-local Workspace drafts, clear basket with confirmation and prompt reset, core/recommended module reasons, ZIP size estimate calculated without rebuilding archive, asset filters and sorting, design detail related templates and share-link copy action. Google Workspace embedded code and downloadable package updated together. Workspace recovery requires reopening the same source and question group; storage availability varies. No server persistence.
- R48: `d9b39ac`, `bf006c3`, `ed0e217`, `ac945a0`, `127ab06`: expanded existing catalogue with 53 designs/elements, 17 modules, 70 illustrations, four courses, routes, appearance sources and framework rules; AI-led outline-to-resource instructions and copyable starter prompt. Embedded data, catalogue and authoritative source instructions synchronised. Links for design package sources are derived from the existing package loader; this is not an exhaustive live link test.

Readback checks: 11 JavaScript files parse; CSS braces balanced; 3,570 framework configurations (single outcomes plus all-outcomes combinations) successfully generated 11–24 files with zero failures. Catalogue, rule, AI-instructions/prompt, embedded Workspace and Google package parity verified. Browser rendering, localStorage behaviour in real browsers, external tool availability, live Pages deployment and all-link acceptance remain unverified. R49 remains deferred pending owner review; R50 remains proposed. Local B10 remains pending reconnection. Remote main is authoritative; do not merge or push abandoned local edits.
