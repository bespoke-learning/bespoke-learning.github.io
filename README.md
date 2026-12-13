# BespokeLearning — Caselet & Assessment Bank

Code-gated delivery of BespokeLearning learning material. The main page is a
code entry gateway: a caselet code opens the caselet, an assessment code opens
the assessment suite at `/assessment-app/`.

**Deep links**

- Caselet: `https://bespokelearning.github.io/?caselet=NEXDYN`
- Assessment: `https://bespokelearning.github.io/?code=AS`

## Caselet codes

<!-- BEGIN:CASELETS -->
| Code | Note |
|------|------|
| `ACCOUN` | Caselet, Accountability |
| `AIRFLO` | Caselet, Air Florida Flight 90 |
| `BUSCAS` | Caselet, Business cases for EQ |
| `CHIAI` | Caselet, China's Ai Vision |
| `CONSCE` | Caselet, Conflict scenarios |
| `CONCEN` | Caselet, Contact Center Chaos |
| `DISEMP` | Caselet, Disney’s Empathy-Driven Success |
| `FLOHOS` | Caselet, Florida hospital |
| `FORPIN` | Caselet, Ford Pinto |
| `GARCOA` | Caselet, Gary coaching Tendulkar |
| `SACTOO` | Caselet, How Sachin took feedback |
| `IBMCUL` | Caselet, IBM's Cultural Reset |
| `INDMOB` | Caselet, Indus Mobility |
| `MICBAC` | Caselet, Microsoft backs Apple |
| `MICCUL` | Caselet, Microsoft’s Cultural Reset |
| `MYGATE` | Caselet, MyGate |
| `NEXDYN` | Caselet, Nexus Dynamics |
| `REBSER` | Caselet, Rebounding Service Failure |
| `RENDUS` | Caselet, Renault Duster |
| `SHESTR` | Caselet, Shell-Strategic Planning |
| `SHIUPL` | Caselet, Shiksha Uplift Foundation |
| `SHIDEL` | Caselet, Shipment Delays |
| `SOCAWA` | Caselet, Social awareness |
| `STOBVG` | Caselet, Storytelling BVG |
| `ESCCAL` | Caselet, The Escalating Call |
| `TURBRI` | Caselet, Turbulence at Brij Retails, PART 2 |
| `VIKHOR` | Caselet, Vikram, Horizon India |
| `VISTEX` | Caselet, Vishwa Textiles |
| `WINSTA` | Caselet, Winning Stakeholders |
| `ZENMOT` | Caselet, Zenith Motors |
<!-- END:CASELETS -->

## Assessment codes

<!-- BEGIN:ASSESSMENTS -->
| Code | Note |
|------|------|
| `AS` | Assessment, Accountability Scenarios |
| `CR` | Assessment, Change Readiness |
| `CRQ` | Assessment, Change Readiness Quiz |
| `YCA` | Assessment, Your Coaching Appetite |
| `YLC` | Assessment, Your Leadership Compass |
| `AYDW` | Assessment, Are You Delegating Well |
| `YTS` | Assessment, Your Team Strength |
| `YJW` | Assessment, Your Johari Window |
| `KLS` | Assessment, Kolb's Learning Styles |
| `LDS` | Assessment, Leadership Decision Styles |
| `LS` | Assessment, Leadership Scenarios |
| `SLS` | Assessment, Situational Leadership Styles |
| `YPS` | Assessment, Your Personality Style |
| `YPB` | Assessment, Your Personal Brand |
| `AYC` | Assessment, Are You Consultative |
| `YSR` | Assessment, Your Strategic Readiness |
| `YSOM` | Assessment, You Stress-O-Meter |
| `YCMS` | Assessment, Your Conflict Management Style |
| `YUI` | Assessment, Your Urgency Index |
| `WBT` | Assessment, Whole Brain Thinking |
| `YCS` | Assessment, Your Character Strengths |
| `YBFP` | Assessment, Your Big Five Profile |
| `SA` | Assessment, Situational Assertiveness |
| `YGI` | Assessment, Your GRIT Index |
| `YDMS` | Assessment, Your Decision-Making Style |
| `YEI` | Assessment, Your Emotions Index |
| `YEP` | Assessment, Your Empathy Profile |
| `YTR` | Assessment, Your Team Role |
<!-- END:ASSESSMENTS -->

## Maintenance

- Source of truth: the Obsidian vault — `WORK/CONTENT/Caselet, *.md` for caselets, `WORK/CONTENT/Assessments/assessment-app/index.html` for assessments. This repo never edits them.
- Easiest publish: double-click `scripts/github-push.bat` in the vault — it syncs assessment notes, rebuilds everything, commits and pushes.
- `node build.mjs` alone copies the assessment suite (with its `?code=` deep-link patch), regenerates `caselets.js`, `assets/` and the two tables above.
- `sync.ps1` does build + commit + push from the terminal.
- Do not hand-edit `caselets.js`, `assets/`, `assessment-app/`, or the generated tables.
