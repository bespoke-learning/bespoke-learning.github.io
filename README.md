# BespokeLearning — Caselet & Assessment Bank

Code-gated delivery of BespokeLearning learning material. The main page is a
code entry gateway: a caselet code opens the caselet, an assessment code opens
the assessment suite at `/assessment-app/`.

**Deep links**

- Caselet: `https://bespokelearning.github.io/?caselet=NEXDYN`
- Assessment: `https://bespokelearning.github.io/?code=AS`

## Caselet codes

<!-- BEGIN:CASELETS -->
| Code | Caselet |
|------|---------|
| `ACCOUN` | Accountability |
| `AIRFLO` | Air Florida Flight 90 |
| `BUSCAS` | Business cases for EQ |
| `CHIAI` | China's Ai Vision |
| `CONSCE` | Conflict scenarios |
| `CONCEN` | Contact Center Chaos |
| `DISEMP` | Disney’s Empathy-Driven Success |
| `FLOHOS` | Florida hospital |
| `FORPIN` | Ford Pinto |
| `GARCOA` | Gary coaching Tendulkar |
| `SACTOO` | How Sachin took feedback |
| `IBMCUL` | IBM's Cultural Reset |
| `INDMOB` | Indus Mobility |
| `MICBAC` | Microsoft backs Apple |
| `MICCUL` | Microsoft’s Cultural Reset |
| `MYGATE` | MyGate |
| `NEXDYN` | Nexus Dynamics |
| `REBSER` | Rebounding Service Failure |
| `RENDUS` | Renault Duster |
| `SHESTR` | Shell-Strategic Planning |
| `SHIUPL` | Shiksha Uplift Foundation |
| `SHIDEL` | Shipment Delays |
| `SOCAWA` | Social awareness |
| `STOBVG` | Storytelling BVG |
| `ESCCAL` | The Escalating Call |
| `TURBRI` | Turbulence at Brij Retails, PART 2 |
| `VIKHOR` | Vikram, Horizon India |
| `VISTEX` | Vishwa Textiles |
| `WINSTA` | Winning Stakeholders |
| `ZENMOT` | Zenith Motors |
<!-- END:CASELETS -->

## Assessment codes

<!-- BEGIN:ASSESSMENTS -->
| Code | Assessment |
|------|------------|
| `AS` | Accountability Scenarios |
| `CR` | Change Readiness |
| `CRQ` | Change Readiness Quiz |
| `YCA` | Your Coaching Appetite |
| `YLC` | Your Leadership Compass |
| `AYDW` | Are You Delegating Well |
| `YTS` | Your Team Strength |
| `YJW` | Your Johari Window |
| `KLS` | Kolb's Learning Styles |
| `LDS` | Leadership Decision Styles |
| `LS` | Leadership Scenarios |
| `SLS` | Situational Leadership Styles |
| `YPS` | Your Personality Style |
| `YPB` | Your Personal Brand |
| `AYC` | Are You Consultative |
| `YSR` | Your Strategic Readiness |
| `YSOM` | You Stress-O-Meter |
| `YCMS` | Your Conflict Management Style |
| `YUI` | Your Urgency Index |
| `WBT` | Whole Brain Thinking |
| `YCS` | Your Character Strengths |
| `YBFP` | Your Big Five Profile |
| `SA` | Situational Assertiveness |
| `YGI` | Your GRIT Index |
| `YDMS` | Your Decision-Making Style |
| `YEI` | Your Emotions Index |
| `YEP` | Your Empathy Profile |
| `YTR` | Your Team Role |
<!-- END:ASSESSMENTS -->

## Maintenance

- Source of truth: the Obsidian vault — `WORK/CONTENT/Caselet, *.md` for caselets, `WORK/CONTENT/Assessments/assessment-app/index.html` for assessments. This repo never edits them.
- Easiest publish: double-click `scripts/github-push.bat` in the vault — it syncs assessment notes, rebuilds everything, commits and pushes.
- `node build.mjs` alone copies the assessment suite (with its `?code=` deep-link patch), regenerates `caselets.js`, `assets/` and the two tables above.
- `sync.ps1` does build + commit + push from the terminal.
- Do not hand-edit `caselets.js`, `assets/`, `assessment-app/`, or the generated tables.
