# ArborField Quote Form — Spec v1

**Date:** 5 December 2026
**Owner:** Paul, Cherry Arbor Co.

## Purpose

Capture everything needed to price a job **on site, during the walk-round**, so the quote is nearly finished before leaving. The evening task becomes check, adjust and send in Xero, not reconstructing the site from notes and photos.

## Principles

- Faster than Google Keep, or it won't get used
- No database, no login, no sync. Works offline on a phone
- About one minute per tree
- No prices in the app. It captures time, crew, risk and quantities; Xero holds item codes and prices
- The form only asks for the judgement calls made on site
- Out of scope: Priority Dial, QTRA/BTRA, client records, job management

## Flow

1. **Job** — client name, address, contact
2. **Site difficulty** — rating plus reason chips
3. **Trees** — add one tree at a time (repeat)
4. **Summary** — reads like a report, top to bottom:
   - Missing items (tappable: client, address, site difficulty, and per tree photo, species, works, hours, risk rating)
   - Labour, crew, risk loading and site line
   - Extras (quantities)
   - For Xero note (Copy)
   - **Save backup** (reopenable .json) and **Save PDF**, nothing else. Everything auto-saves on the phone as you go
   - Save PDF: one A4 PDF with client and site, summary, scope per tree, hazards, notes and photos (3 across). Saves straight to the device: Downloads on Android (Chrome's "Ask where to save files" setting gives a folder picker), a Save As window on computers. A small "or share it" link opens the share sheet instead
   - **Save backup** saves a **ZIP job pack** straight to the device: `Base-YYMMDD-job.zip` unzips to a `Base-YYMMDD/` folder holding `job.json`, `Base-YYMMDD-quote.pdf`, `Photos/` (marked-up versions) and `Photos/Originals/` (unmarked originals of any marked photo)
   - **Open backup** loads a ZIP (or an older .json) from the device; photos get fresh IDs so the same pack can be opened twice safely
   - **Jobs on this phone** (Job tab): New job and Open backup never wipe anything; the current job is put aside in this list. Tap to reopen (the job you were on is put aside in its place); Delete removes a job and its photos. Shows roughly how much storage is used. The app asks Chrome for persistent storage so the phone is less likely to clear it
   - Small link to save full-size photos separately
   - Trees as reference cards (photo, species, works, hours, risk, hazards, notes), tap to edit; Copy scope

## Fields

### Job

| Field | Input |
|---|---|
| Client name | Text |
| Find address | Search as you type (OpenStreetMap via Photon, Australia only), or the location button fills it from GPS. Street types shortened (Street → St) |
| Street address · Suburb · State and postcode | Filled by lookup, always editable for manual entry |
| Mobile / phone | Auto-spaced: 0400 000 000 · 02 4900 0000 · 1300 000 000; +61 converted to 0 |
| Email | Text |
| Crew size | Stepper (default 2) |

### Site difficulty (expectation-setting, not a price input)

- **Rating:** Easy / Moderate / Difficult
- **Chips:** steep block, tight access, no truck access, long carry to chipper, traffic management, overhead lines, soft ground
- **Note:** optional free text
- Time for difficult sites goes into the tree hour estimates

### Per tree

| Field | Input |
|---|---|
| Photo(s) | Taken in-form, auto-labelled T1, T2… |
| Species | Pick list, or "Unknown" |
| Works | Multi-select from standard works list |
| Hours | Stepper, 1 hr steps |
| Hazard chips | Deadwood/decay, lean, over structure, near power, near road/footpath, poor access, needs rigging, unstable ground |
| Risk rating | One tap on the 5×5 matrix → loading % |
| Notes | Free text (phone dictation) |

### In-form camera (per tree)

Replaces a plain photo field. Opens full screen from the tree step.

- **Live overlay:** a true-vertical line set by gravity (not by how the phone is held), plus 5°, 10° and 15° lean guides fanning from the base of frame
- **Level readout:** phone tilt shown live; turns green within 1° of vertical. Also flags when the camera is pointing up or down
- **Steady check:** the shutter lights up when the phone is level and still. Optional **Auto** mode fires once it has been level and steady for about 0.7 s
- **Burned-in footer:** tree number and base name, date and time in eastern Australian time (AEST/AEDT, Australia/Sydney, whatever the phone's own setting), GPS lat/long with accuracy, compass heading (magnetic), and phone tilt at capture
- **Photo size:** capped at 1600 px on the long side, JPEG quality 0.8 (roughly 250–450 KB each)
- **Lean** toggle in the camera turns the lean lines on; **off by default**. Lines only appear in the photo when on
- Compact level readout (top left) and GPS/heading (top right) so they don't block the view
- **Lean step** − + control (cherry buttons) appears in the camera when Lean is on: 1° to 15° between guides, 3 guides each side by default. Saved on the phone and overrides theme.css; Settings shows both values with "Copy for theme.css" and "Use theme.css value"
- **Lean lines are solid colour** (no dark edge), bolder: 2 px dashed guides, a heavier solid true vertical, bold 13 px labels. They reach half the screen height by default (`--lean-length`)
- theme.css is organised in 8 numbered sections (app colours, fonts, camera readouts, camera buttons, lean lines, photo stamp, photo markup, PDF incl. title and company text)
- **Photo stamp** colours and text size are set in theme.css
- **Smoothing:** time-based, so it feels the same on any phone; strength set by `--lean-smoothing` in theme.css (default 0.35 s)
- **theme.css** (separate file in the quote folder) holds every camera size and colour, plus smoothing: readout and tag sizes, line width, label size, which angles to draw, fan origin, crossbar width, colours. Edit it on GitHub and refresh. If it's missing, built-in defaults apply
- No image stabilisation: web pages can't reach the phone's stabilisation, so the steady check stands in for it
- Field note: lean shows fully only when shot side-on to its direction. Take two shots about 90° apart; the heading stamp records which way each faced
- Needs HTTPS and a one-time camera, location and motion permission

### Gallery photos and saving (Dec 2026, after first field test)

- **Gallery** button beside Camera: pick one or several photos. Each is resized to 1600 px and gets the same stamp bar, filled from the data the phone saved inside the photo: date/time (shown in AEST/AEDT when the photo records its time zone), GPS, and heading where present; otherwise "GPS: not in photo". The bar says "From gallery"
- **Save** button in the photo viewer (next to Mark up) saves that photo to the device as `Base-YYMMDD-T1-1.jpg`

### Species

- Search box like the address lookup: type a few letters of a botanical or common name. Results include "Genus spp." for each genus (e.g. Eucalyptus spp.)
- Separate **Genus**, **Species** and **Common name** fields below, all editable; the combined name (e.g. "Eucalyptus obliqua (Messmate)") is what appears on cards, the scope and the PDF
- Older single-line species entries are split into the three fields automatically

### Camera (after first field test)

- Asks for the full sensor (4:3) so 1× shows the whole view, and the preview is no longer cropped: what you see is the photo. Lean lines are aligned to the picture area
- Zoom buttons (.5×, 1×, 2×…) appear where the phone lets Chrome control zoom; a **Lens** button cycles rear cameras where several are exposed and zoom can't reach the wide lens
- GPS tag is tappable: retries, or shows how to unblock location in Chrome and for the home-screen app when it says blocked

### Names, framing, crew and equipment (9 Dec 2026)

- **Names:** FieldArbor is the app; the tools are **Quote**, **Lean** and **Tally** (launcher tiles and headers). File names unchanged (`ArborField.html` etc.)
- **Client tab** opens first; order: Client name, Mobile, Email, address search, Street, Suburb, State/postcode, site map with draggable **house pin** (`--map-house`); **Find on map** for hand-typed addresses
- **Site-wide maps follow the Client frame:** Trees, Summary and PDF maps use the frame's centre and width (so they match what you framed), zooming out only if a pin falls outside. **Only the Client map sets the site view** (Use view appears there alone); the Trees and Summary full-screen maps can be zoomed and dragged to look around but change nothing
- **Crew** moved to the Summary, top of a **Crew and equipment** card with the extras
- **Settings → Equipment and extras:** editable list (name, unit, delete ✕ with confirm, + Add item). Renaming an item carries its quantity on the current job

### FieldArbor launcher and tools (9 Dec 2026)

- Files now live at the repo root (`FieldArbor/`): `index.html` (launcher), `ArborField.html` (this app, renamed), `ArborLean.html`, `ArborTally.html`, shared `theme.css`, `sw.js` (offline cache for all pages). Every tool has a home button back to the launcher
- **Centre-line lean view** (the camera's Lean button, and ArborLean): a fixed vertical line down the middle of the screen. Tilt the phone until the line runs up the trunk; the phone's tilt is the lean. Big white angle readout with a navy outline, low in the frame just above the shutter (`--lean-readout-position: 0.8`, so it stays off the centred subject), plus "Leaning right · towards E (90°M)". Direction = camera heading ±90° (right = clockwise); accurate when standing side-on to the lean. No steady/auto check in this view. Burned into the photo exactly as shown. Stamp bar unchanged. The older fan guides remain available via `--lean-style: fan`
- **ArborLean** = ArborField opened in lean mode (`ArborField.html#lean`): camera-first screen with its own photo gallery (separate from jobs), viewer with Save / Mark up / Delete. Lean is always on. Saved photos named `Lean-YYMMDD-HHMMSS-7.5R.jpg`
- **ArborTally**: one big counter (split-flap digits), big +1 button, −1, hold Reset for 1 s, keeps its count on the phone
- theme.css: section 5 is now "Lean view" (centre-line settings, readout size/colour/outline/position); new section 10 ArborTally

### Maps round 2 (9 Dec 2026)

- **Pins:** location-pin shape (tip on the tree), white outline, number only (1, 2, 3). Text elsewhere keeps "T1"
- **Overview maps** (Trees tab, Summary, PDF): tree pins only, navy
- **Tree maps** (photo-size tile on the tree page, map on each Summary tree card, full screen): that tree's pin in navy, other trees faded grey, its photos as numbered salmon dots (1, 2, 3 = photo order and file names `…-T1-1`) with see-through cones and a lighter edge
- **Summary tree cards:** numbered photo thumbnails, then the tree map below
- **Site framing (Job tab):** picking an address (or Use my location) sets the site and shows a site map. Tap it, drag/zoom to frame the property, **Use this view**. Trees, Summary and PDF maps start from that frame and zoom out only if a pin falls outside it. Zooming in full screen never changes the other maps
- Corner enlarge icon on map cards; map hints fade after a few seconds
- **Risk matrix in Settings:** just **Minimum %** (default 2) and **Maximum %** (default 20); plus an **Even / Steep** switch (default Even). The grid fills itself from the standard risk score, likelihood × consequence (1–25): scores 1–3 = 0%, score 4 = Minimum, score 25 = Maximum, climbing in a straight line between (Even) or rising faster early (Steep, square-root curve). Shows as a read-only preview. The grid on each tree is unchanged
- **Custom %** on each tree (optional) overrides the matrix for that tree; shown as "(custom)" on cards and in the PDF

### Survey tool (10 Dec 2026): tree schedule + optional ISA BTRA

BTRA became **Survey** (`Survey.html`; `BTRA.html` redirects; same storage, jobs carry over). Launcher: "Survey · Tree schedule and ISA BTRA".

- **Tree page, top:** Tree #, on adjoining land, species search (Quote's list) with genus / species / common name, origin (Locally native, Native, Exotic, Environmental weed)
- **Size:** height, crown radius (to the drip line), DSH at 1.4 m with + Add stem, palm/cycad/tree fern, diameter above root buttress (optional), TPZ (only if different from the NRZ). Live: combined DSH √(Σ DSH²), NRZ = 12 × DSH (2–15 m; palms etc. 2 m), SRZ = (D × 50)^0.42 × 0.64 (1.5 m when D < 0.15 m) — AS 4970:2025 cl. 3.2, 3.4, App. A
- **Condition:** age, health, structure, with the assessor's AHCARB511 descriptors shown for the chosen option
- **Value:** ULE (Long / Medium / Short / Remove) + category 1–n with its definition, landscape significance (Very high / High / Moderate / Low), retention value (High / Medium / Low / Remove) suggested from ULE × significance (AHCARB511 matrix collapsed to four columns; dead/dying, hazardous or Remove 1 → Remove), override with "Use suggestion" to go back; heritage/cultural, ecological/habitat, site features
- **Outcome:** defects observed, recommendation (Retain, Retain and prune, Transplant, Remove), works/details (blank uses BTRA mitigation option 1), priority, notes, tree location + GPS
- **ISA BTRA switch** per tree: on shows time frame and the full ISA form sections; trees made before Survey have it on
- **Chips:** "Retention: …" (green/yellow/coral/navy) and "Risk: …" (ISA rating) on tree cards and the tree header
- **Save ZIP** `Base-YYMMDD-FLD.zip` → `YYMMDD-FLD/` with `Base-SCH.xlsx`, `Base-BTRA.pdf` (BTRA trees only), `Photos/T1-1.jpg…`, `job.json`. Also Schedule only, BTRA PDF only, Open ZIP
- **Base-SCH.xlsx:** row 1 site (client, address, date, assessor, AS 4970:2025), header row 3 with filter, one row per tree: Tree no., adjoining, genus, species, common, origin, age, height, crown radius, DSH, stems, buttress diameter, health, structure, ULE, ULE category, significance, retention, heritage, ecological, site features, defects, recommendation, works, priority, NRZ, SRZ, TPZ, ISA risk rating, residual risk, latitude, longitude, location, photos, notes. Second sheet **Key** with every descriptor definition and the zone formulas. Latitude/longitude let Google My Maps import the file as pins
- Not used (decided): TreeAZ, IACA STARS, Hazard rating (ISA rating instead), vigour, ULE category (10 Dec: removed; ULE alone)
- Descriptors are the assessor's wording verbatim (Age last option "Senescent"; retention High / Moderate / Low + Remove). Definition of the chosen option shows under each field; no "?" on those fields
- Species epithet always lower case (genus capitalised), in Survey and Quote
- New job, Open ZIP and Jobs on this phone are on the Job tab (tap New job twice); Save tab holds the exports

### Survey: site conditions, BTRA order, outcome (10 Dec 2026, evening)

- **Site conditions** card on the Job tab (once per site): weather on the day (multi), wind km/h, terrain, aspect (when sloped), soil, drainage, wind exposure, recent site changes (multi, None exclusive), land use, site notes. Builds a report sentence ("The inspection was done on … in overcast and windy conditions, with winds of 20–35 km/h. The site is gently sloping residential land with a north aspect. Soils are moist clay…") with Copy; also row 2 of the schedule
- Wind exposure (Sheltered/Partly exposed/Exposed → Protected/Partial/Full) and site changes seed each tree's BTRA once when its BTRA is turned on; change per tree if it differs
- Tree page order: Tree, Size, Condition, Value, **ISA BTRA** (+ its sections), **Outcome**, Photos
- Outcome: "From the BTRA" lists failures rated Moderate or above with their rating; typed box becomes "Other defects observed"; schedule column joins both. One Notes field per tree (schedule and ISA form)
- Risk: a BTRA tree with no rated failures is **Low** (app, schedule and PDF)
- PDF writes "None" on the failure type line of any part marked No concerns (per ISA form instructions)
- Heritage, ecological and site features: "?" cards with examples and example placeholders; site features = function only (AS 4970 2.2.2(j))
- Parked: site constraints field (2.2.2(k)); planning overlays → report checklist (reminder set for Sat 12 Dec)

### Tree Risk (12 Dec 2026): replaces Survey on the launcher

`TreeRisk.html`, launcher tile **Tree Risk · Tree risk and health assessment · ISA BTRA**. Survey stays as a fallback ("Previous version: Survey" under the tiles and at the foot of the Client tab) and is not changed.

- **Own storage** (IndexedDB `treerisk-v1`). On first open it copies Survey's current job, its Jobs on this phone, prefs and the ISA form PDF; Survey's data is only read. A note says what was copied (OK dismisses it)
- **Tabs:** Client · Trees · Save. Client = Quote's fields (client name, mobile/phone, email, Find address with location button, street, suburb, state and postcode, site map with house pin and Use view), separate data from Quote. Then **Job** (date, assessor, tools, **Development site** switch), Site conditions, **Site photos**, New job, Jobs on this phone, Open ZIP
- **Development site** off: no buttress diameter, NRZ, SRZ or TPZ on the tree page or in the schedule (data kept, DSH always recorded). On: those return, plus **TPZ N/A** per tree ("N/A" in the schedule). Jobs copied from Survey start on if any tree had a buttress diameter or TPZ
- **Tree numbers are automatic**, 1 to n in list order. **Reorder** on the Trees tab: large ↑ ↓ buttons, rows show "was Tree 8"; Done renumbers. Tabs, ISA forms, schedule and photo names follow
- **Tree page:** Tree, Size, Condition, Value, **Notes** (one field, placeholder "House 8 m east of trunk; fence on drip line"), ISA BTRA switch, BTRA sections, Outcome, Photos. BTRA cards have a teal edge and a band "ISA BTRA · Targets" etc. (`--btra-accent` #45818E in theme.css)
- **H/D** (height ÷ DSH, single-stem trees) in the Size line; above 50 shows "Mattheck threshold exceeded" (indicator only, not a rating). Reference to confirm
- Foliage: hint under the percentages (normal colour; chlorotic = yellowish-green to yellow; necrotic = dead; about 100%)
- Section bar arrows 40 px; they fade 3.5 s after a tree opens and come back when the bar is touched
- **Photos kept clean:** the camera no longer burns the bar in (camera.js `clean:true`). The viewer draws the stamp live. **At export** (Save ZIP, viewer Save) the bar is burned in with the tree's number at that moment, and EXIF is written: date taken with offset, GPS position and accuracy, heading (M/T), description (e.g. "T3-1 · Base · species · Cam tilt 2.1° · lean"). Renumbering needs no restamping
- **Bars from Survey** are found and cut off when copying from Survey or opening a Survey ZIP; a photo whose bar can't be found reliably keeps it and is reported
- **Save ZIP** `Base-YYMMDD-FLD.zip` → `YYMMDD-FLD/`: `Base-SCH.xlsx`, `Base-BTRA.pdf`, `Photos/Site-1.jpg…`, `Photos/T1-1.jpg…` (stamped + EXIF), `Photos/Originals/` (clean + EXIF), `job.json` (reopens the clean copies)
- Tested against an 8-tree, 14-photo job made in Survey: copy, bar removal (sizes match the unstamped photos), reorder 8 → 3, stamps and EXIF, Survey untouched, both ZIPs reopen; 66/66 built-in checks
- **TreeAZ (12 Dec, evening):** own white card (first a per-tree switch; later the same night made part of every tree) below Value (section bar: Tree, Size, Condition, Value, TreeAZ, Notes, BTRA). A supporting judgement beside retention value and ULE (both unchanged). Barrell's Figure 1 wording (TreeAZ ANZ Version 10.10): Z1–Z12 under the four headings, first that applies sets the category and fades the rest; none → A1–A4; ZZ tick on Z4–Z8, AA tick on A1 (cleared when the category changes); tap again to clear. Pointers from the tree's own data, never automatic: dead or dying → Z4, hazardous → Z5/Z6/Z9, environmental weed → Z3, under 5 m → Z1, ULE Short/Remove → check 10-year line, heritage → A3, ecology → A4. Schedule column **TreeAZ** after Retention value (e.g. Z5, Z4 (ZZ), A1 (AA)); Key sheet gets the full table, notes and credit when any tree uses it. Trees list shows "TreeAZ A2". Copyright: Barrell Tree Consultancy; credit line in the app and Key sheet (permission for reproducing the table in issued reports not yet sought)
- **Schedule layout (12 Dec, late; final for the field test):** modelled on Matt's tree health and impact table, with TreeAZ as the retention value. **Schedule** sheet: No. · Identification (Genus species (Common)) · Age · ULE · Health · Structure · Significance · TreeAZ · ISA risk · Height (m) · DSH (cm) · [NRZ (m) · SRZ (m) on development sites] · Comment. DSH is one figure; multi-stemmed trees show the combined DSH with * (e.g. 54.1*), and Comment starts "Multi-stemmed: 45, 30 cm, DSH √(45² + 30²) = 54.1 cm." followed by BTRA defects (Moderate+), typed defects and notes. Footnotes under the table for * and the TreeAZ credit. **Details** sheet: everything else (genus, species, common, origin, adjoining, crown, stems, DSH working, buttress, NRZ working, TPZ, AHCARB511 retention value, heritage, ecology, site features, defects, recommendation, works, priority, residual risk, lat/long, location, photos, notes; zone columns on development sites only). **Key** sheet unchanged plus DSH line and full TreeAZ table. Cards in the app unchanged, except TreeAZ is now on every tree (no switch) and its pointer line updates as you type
- **TreeAZ questionnaire (14 Dec):** default view is Barrell's Figure 2 flow chart, his wording and order: "Is the tree a local policy exemption?", "Is there a high risk of tree death or failure?", "Is the tree an excessive nuisance?", "Could the tree be removed for good management?", each with the flow chart's examples and large No / Yes buttons. Yes opens that group's Z subcategories (Figure 1 wording) and stops; four No answers open Category A (Important) with A1–A4. ZZ / AA ticks as before. Changing an answer clears the result and the questions after it. **Full list** switch (Off by default, remembered on the phone) shows Figure 1 to pick from directly; both views stay in step. Colours from Figures 1 and 2: Z text #0000FF on #DDFBFF, A text #008000 on #E5FFE5 (theme.css `--az-*`). Schedule shows the code only (e.g. A4, Z4 (ZZ)); clients refer to the appendix. Purpose: supporting, defendable evidence beside the assessor's own judgement, not relied on alone
- **Schedule table (14 Dec, for this week's jobs):** after Matt Branagh's tree health and impact table. Columns: No. · Species ("Genus species – Common name") · Age · Ht (m) · DSH (cm) (* = multi-stemmed, combined) · NRZ / SRZ (m) (one column, "6.5 · SRZ 2.4", development sites only) · Health · Structure · ISA Risk · ULE · TreeAZ · Comment. Single letters, heading gives the meaning: Age Y/SM/M/S; Health G/F/P/D; Structure G/F/P/H; ISA Risk L/M/H/E, "–" where no BTRA; ULE L/M/S/R. Key block under the table; Key sheet starts with "Schedule column / What it shows" definitions and the letter key, then the full descriptors. Significance (now judged through TreeAZ) and full-word ratings on the Details sheet. Development site switch also on the Save tab. SRZ needs the diameter above the root buttress; shows "–" without it
- **Hazard and report appendix (14 Dec, afternoon):** Hazard field (Low / Medium / High, AHCARB511 tree descriptor wording, as in Matt Branagh's reports) on the Condition card after Structure, with a suggestion from health and structure (Hazardous → High; Poor structure, Poor or Dead/dying health → Medium; else Low) that never fills itself in. Reason: Hazard is the tree's own condition, ISA Risk weighs targets; showing both explains e.g. Hazard M / Risk L. **Schedule columns now (Paul's order):** No. · Species · Ht (m) · DSH (cm) · [NRZ / SRZ on development sites] · Health · Structure · Hazard · ISA Risk · ULE · TreeAZ · Comment (Age moved to Details). **Key sheet** = report appendix material: column definitions and letter key, then 1. Tree descriptors (DSH, age, health, structure, hazard, ULE, significance, retention value, origin, zones), 2. TreeAZ (Figure 1), 3. ISA BTRA (method, likelihood of failure / impact / consequences, Matrix 1 and 2, what each risk rating means, paraphrased with a note to check against current ISA publications)
- **Schedule columns (14 Dec, final for this week):** No. · Identification · Age · Ht (m) · DSH (cm) · [NRZ / SRZ on development sites] · Health · Structure · Hazard · ISA Risk · ULE · TreeAZ · Comment. Age letters follow Matt's four classes: Y, SM, M, OM (Over mature = senescent; stored value "Senescent"). Hazard uses Medium (Matt's word) so its middle band differs from ISA's Moderate. Suggested method sentence for reports: Hazard rates the tree's condition and defects only; ISA Risk adds likelihood of impact and consequences; recommendations are based on ISA Risk, Hazard informs monitoring and reinspection
- **One switch per job (15 Dec):** renamed **Tree Survey & Risk** (launcher: "Tree survey · optional ISA BTRA"; fallback link now "old Survey"). **ISA BTRA** is a job switch in the Client tab's Job card (beside Development site), replacing the per-tree switch: On = every tree gets the BTRA sections (fill only what applies; no likely failures = Low), schedule gains ISA Risk, Key sheet gains the ISA section, Save makes the BTRA PDF; Off = none of it (entries kept). Jobs from before start On if any tree had the BTRA. ISA tree health fills itself from Health (Good / Fair / Poor) when empty. **Hazard removed** (tree page, schedule, Details, Key): on BTRA jobs the likelihood-of-failure ratings cover it; on survey jobs Structure H (Hazardous) flags it. Condition card (Age, Health, Structure) stays in both, as the ISA form has no age or single structure rating. Schedule: No. · Identification · Age · Ht (m) · DSH (cm) · [NRZ / SRZ] · Health · Structure · [ISA Risk] · ULE · TreeAZ · Comment
- **Hazard or ISA Risk, and Tree complete (15 Dec):** ISA BTRA Off → Hazard field (Matt's L/M/H, with suggestion) on the Condition card and a **Hazard** column; On → no Hazard field, **ISA Risk** column. Never both; an unused column isn't exported. **Tree complete** button at the bottom of each tree lists what's still empty (species, age, height, DSH, health, structure, Hazard or BTRA targets, ULE, TreeAZ) and asks for confirmation with a reminder that the entries go into the schedule / ISA form as they are and may be relied on. Marking anyway is allowed; tap again to reopen. Completed trees get a green tick on their tab and in the Trees list. ISA Risk is exported, and shown in the header and list chips, only for completed trees; otherwise "–" (never an assumed Low). Save tab shows "n of N trees complete" with links to the rest; saving is still allowed
- Header and Trees-list chips follow the schedule: **Hazard** chip (green / amber / red) on survey jobs, **Risk** chip on BTRA jobs ("–" until complete)
- **15 Dec, morning round:** ISA PDF leaves the overall rating blank for trees not marked complete (matches the schedule's "–"). **Retention value field removed** (TreeAZ is the value judgement; landscape significance stays); header chip and tree-tab dot now show TreeAZ (A green, Z blue, TreeAZ colours); retention dropped from Details and Key. **Version lines:** `APP_VERSION` (YYMMDD-HHMM) in TreeRisk.html (bottom of Save tab) and ArborField.html (bottom of Summary, also Settings), `FieldCam.version` in camera.js shown beside each, and a "Home page version" line in index.html's footer. Update these with every upload. Reminders set: today 3 pm (TreeAZ permission, Matt's descriptor attribution, ISA paraphrase check); Sat 19 Dec 10:15 (backup system, Client/Site tab consistency between Quote and Tree Survey & Risk, shared summary-page layout, moving Quote to clean photos)
- **ISA PDF table fix (15 Dec, 5:25 pm):** the risk categorisation table on page 2 now fills from the top with no gaps, in app order (Branches 1, Branches 2, Trunk, Roots and soil, Other), skipping empty parts; previously each part had a fixed row, so e.g. branches + roots landed in rows 1 and 4. Anything beyond the form's five rows would go on the overflow page. Ratings unchanged. TreeRisk version 261215-1725
- **Feature freeze:** no new fields until Tree Risk has been used on one or two real jobs; then prune what was skipped
- Still to do: Quote site photos (camera on the Client tab, Site-1… in the ZIP and in the Quote PDF)

### Help cards (10 Dec 2026)

- Shared `help.js`: small "?" beside a label opens a short card from the bottom (Close or tap outside). Quote: address, site map, difficulty, works, hours, hazards, risk loading (uses current settings), Custom %, tree location, labour (uses day length and minimum), crew and equipment, Settings items. Lean: reading the angle. Survey: DSH, buttress diameter, NRZ/SRZ (AS 4970:2025 clauses), TPZ, adjoining land, works, BTRA switch, ISA target zone, occupancy, one card per failure (likelihood of failure, impact, consequences), risk categorisation

### Quote updates (10 Dec 2026)

- Settings → Standard works is a list editor like Equipment and extras (name, scope wording, ✕ with tap-again, + Add work). Renaming a work updates trees on the current job
- Full-screen maps show a live blue "you are here" dot (`--map-me`) and a locate button that centres on it
- Aerial photos requested up to zoom 18 (`--map-aerial-max-zoom`, was 19) and enlarged past that, so rural sites don't fall back to grey "no data" tiles; 17 if a site still shows grey


### BTRA tool (9 Dec 2026)

Separate from Quote: own file (`BTRA.html`), own storage, launcher tile **BTRA**. Same look via theme.css (section 11: risk chip colours, sketch colours and line weights).

- **Tabs:** Job (client, street, suburb, date, assessor, tools; shared by every tree's form) · Trees (cards with tree number, species, DBH, height, targets, overall rating) · Save
- **Tree page:** numbered tree tabs (rating dot, + adds a tree) and section links; all ISA V3 BTRA fields and logic from the earlier data sheet (Matrix 1, Matrix 2, overall = highest row, override needs a reason, 66 checks at `BTRA.html#test`). Tree location per tree with Use GPS
- **Sketch:** Draw sketch opens the form's own page 2 diagrams (grid, tree outline, north circle) with pen, arrow, circle, line and text; marks are stored in form coordinates and land exactly on the PDF. Default colours: blue ink, red, black, green
- **Save tab:** Save PDF (all trees, A4, 2 pages per tree plus continuation pages for long entries; each tree also has its own Save PDF), Save backup / Open backup (`Surname-Street-Suburb-YYMMDD-BTRA.json`), Jobs on this phone (New job and Open backup put the current job aside, never wipe it). Autosaves as you type
- **ISA form:** uses `Tree_Risk_Assessment_Form_V3.pdf` from the repo if present, otherwise asks once to pick it and keeps it on the phone; checked against the V3 file the positions were measured from
- Dropped from the data sheet: the RPG theme and its switch, embedded fonts; pdf-lib now loads from cdnjs (cached for offline)
- **Photos (10 Dec 2026):** floating camera button on each tree page (bottom right) plus a Photos section at the end of the tree with Camera and Gallery. Same camera as Quote (stamp, lean, zoom, lens). Photos belong to the tree, are not printed on the ISA form, and are numbered T1-1, T1-2… Viewer: Save (as `Base-YYMMDD-T1-1.jpg`), Delete
- **Save ZIP:** `Base-YYMMDD-BTRA.zip` unzips to `YYMMDD-FLD/` holding `Base-BTRA.pdf`, `Photos/T1-1.jpg…` and `job.json`; drop it into the site folder (the folder is the label, so photo names carry no codes). **Open ZIP** reopens the job with its photos (also opens older .json backups). PDF only remains as a separate button. Save tab shows storage used on the phone

### Shared camera (10 Dec 2026)

- `camera.js` at the repo root holds the camera, lean lines, stamp and gallery import, used by Quote, Lean, Survey and Tree Risk (12 Dec: `clean:true`, `burn`, `unburn`, `exif` added for Tree Risk; Quote unchanged). Each tool decides where photos are kept; the camera itself is identical everywhere, so fixes are made once
- Quote's camera behaviour is unchanged (retested: camera, gallery import, lean mode)

### Tree locations and maps (Dec 2026, trial: refine or remove)

- **Pin tree here** (tree page, under Photos): stand at the trunk and tap. Averages up to ~9 s of GPS, weighting the best fixes, and stops early once it gets three fixes at ±4 m or better. Shows "Pinned ±x m"
- **Place on map** (beside Pin tree here): opens the site map at the Client view; tap where the tree is, drag the pin to fine-tune, tap Done. Shows "Placed on map". For trees you can't stand at, or when GPS is poor
- A tree with no pin uses its first photo's position, drawn as a dashed pin
- **Photo positions:** every camera or gallery photo with GPS shows as a dot, with a cone pointing the way the phone faced. Camera headings are magnetic; `--map-declination` turns them to true north (≈12.5° Newcastle, 15° Hobart). Gallery photos recorded against true north aren't adjusted
- **Trees tab:** map card at the top with all pins and all photos
- **Tree page:** a photo-size map tile at the end of the photo row (this tree highlighted, its photos only)
- **Summary:** map card with tree pins only
- **Full-screen map** (tap any map): drag to pan, pinch or +/− to zoom, Fit. On a tree's map, drag its pin to fine-tune the position (marked "moved on map")
- **PDF:** "Site plan" section after the Summary with the pins, a note that positions are phone GPS (±5–10 m) and the map credit
- **Aerial / Street switch** on the full-screen map (remembered on the phone; applies to all maps and the PDF). Aerial = Esri World Imagery (internal use). Works without a key via Esri's public tile server; `--map-esri-key` in theme.css switches to Esri's keyed service (free ArcGIS Location Platform account), which is what Esri's terms expect
- Street tiles: OpenStreetMap (free, credit shown). No caching for offline; without signal the pins still draw on a blank background with "Map tiles need signal"
- All map colours, cone width and opacity, declination, max zoom, tile source and credit are in theme.css section 9

### Photo markup

- Open any photo → **Mark up**. Tools: pen, arrow, circle, straight line, text. Colours: red, yellow, white, black (swatches have no outline; the selected one is enlarged with a dot). Thin / thick. Undo, Cancel, Save
- **Text is typed straight onto the photo:** with Text picked, tap the photo and a box appears there. Drag the box to move it; tap outside (or Enter) to place. Tap an existing label with Text picked to edit or move it again. Colour and thin/thick can change mid-edit. The editor fits above the keyboard while typing
- Marks get a soft dark edge so they read over foliage and sky (adjustable or off in theme.css)
- **theme.css** now also holds app colours, fonts and markup colours, line weights, text size and edge strength
- The original photo is always kept; marks stay editable on re-open; **Remove markup** restores the original
- The marked version is used in the PDF, photo exports and the backup (the backup carries the original too)

### Extras (separate line items)

Green waste (loads), truck, chipper, plus others. Each is a quantity only. Names can match Xero item names or codes.

## Time and risk logic

```
Hours on site = Σ tree hours
Short job     = under half a day (4.25 hrs) → billed in hours, minimum charge 2 hrs (setting; some use 3)
Days          = otherwise rounded up to half days, where a day = 8.5 hrs (setting)
                e.g. 5 hrs → 1 day · 8.5 hrs → 1 day · 9 hrs → 1½ days
Risk loading  = Σ tree % ÷ number of trees   (unrated trees count as 0%; rounded to whole %)
```

- Output is hours or days × crew; the rate and final prices are set in Xero
- Risk loading is one percentage applied to the labour line in Xero, never to extras
- Averaging across all trees means low-risk trees pull the loading down, so customers aren't charged at the worst tree's rate (decided: keep it fair). If a nasty tree is under-loaded, add time to its hours rather than bend the average

## Risk loading matrix (v4, L×C score, Even)

Score = likelihood (1–5) × consequence (1–5). Scores 1–3 = 0%; 4 = Minimum; 25 = Maximum; straight line between. Defaults Minimum 2%, Maximum 20%:

| Likelihood ↓ / Consequence → | Insignificant | Minor | Moderate | Major | Catastrophic |
|---|---|---|---|---|---|
| **Rare** | 0% | 0% | 0% | 2% | 3% |
| **Unlikely** | 0% | 2% | 4% | 5% | 7% |
| **Possible** | 0% | 4% | 6% | 9% | 11% |
| **Likely** | 2% | 5% | 9% | 12% | 16% |
| **Expected** | 3% | 7% | 11% | 16% | 20% |

Steep uses √ of the same position, so mid-range cells sit higher. Changing Minimum, Maximum or the switch regenerates the grid.

Stored as an editable lookup table. Check against three or four recent jobs before relying on it.

## Output

**Export** opens the share sheet with the Xero note, scope and all photos in one go. **Save file** saves the job file. Together they cover:

1. **For Xero** — a short note, e.g.:
   - Labour: 1½ days × 2 crew (10 hrs on site)
   - Risk loading: 7% of labour
   - Chipper × 1 day · Green waste × 2 loads
2. **Scope of works** — per tree: number, species, works, notes
3. **Site line** — e.g. "Site: Difficult — no truck access, long carry"
4. **Photos** — named to the CAC filing guide (Surname-NoStreet-Suburb, YYMMDD) with the tree number appended

5. **Job file** — one .json file with the whole job and photos, to save to Drive and reopen later. New job warns if the current job hasn't been exported

Share via the phone's share sheet (copy, email to self, or save to Drive).

## Settings (set once)

- Hours in a day (default 8.5), minimum charge in hours (default 2) and default crew
- Standard works list with scope wording
- Extras list (name and unit)
- Species pick list
- Risk matrix percentages

## Build approach (to confirm)

A single web page hosted on GitHub Pages (HTTPS, required for camera, GPS and motion sensors), with a small offline cache so it opens without signal once loaded. Job data stays on the phone until exported; photos are stored on the phone too. No backend. An APK can come later if the form proves itself in the field.

## Still needed from Paul

- Standard works list and preferred scope wording for each
- Full extras list, named to match Xero items
- Common species list
- Sign-off on the matrix percentages
