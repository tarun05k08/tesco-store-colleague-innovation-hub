> Independent personal prototype; not an official Tesco product, service, communication, or endorsement. Sample records, metrics, and financial figures are illustrative. This is not official process guidance.

---

# Tesco | Store Colleague eXperience | Innovation Hub

A Tesco-inspired web-based idea intake and tracking prototype using Tesco blue, red accents, and red/amber/green (RAG) gate-readiness indicators. Teammates can submit an idea, browse and filter the idea pipeline, and follow each idea through five New Product Introduction (NPI) phases:

1. Ideation
2. Validation
3. Experimentation
4. Incubation & Development
5. Commercialization & Scaling

The four gates between phases use the screenshot-provided exit criteria. Phase details also show activities and stakeholder groups. An idea cannot advance through a gate until both exit criteria are checked. Gate approvals are simulated in this prototype.

## Run locally

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite. To create a production build, run `npm run build` from `frontend/`.

## Publish with GitHub Pages

The GitHub Actions workflow builds the frontend and publishes it to GitHub Pages whenever changes are pushed to `main`. In the repository's **Settings → Pages**, set the build and deployment source to **GitHub Actions**. The site is a static prototype: submissions, votes, and comments remain local to each browser and are not shared across users.

## Prototype scope

The frontend includes sample ideas and stores submissions and stage changes in the current browser's `localStorage`. The six-frame dashboard places the compact team sparkboard in the top row and funding requested in the bottom row. It ranks intake for STEP, Availability, Stock Surplus, DRT, Price, and Prod/Ops/Prog, with 10 participation points per idea; it celebrates participation rather than idea quality. Idea submitters can add optional annual Tesco revenue, annual cost savings, and one-off lump-sum implementation cost in GBP. Funding requested totals implementation-cost estimates; the seeded estimates total £555,000 and are illustrative, not Finance-validated. The first KPI includes an illustrative June–November idea-intake chart. Annual estimate totals may overlap. After submitting, the prototype shows a tracking ID, the next steps, and a preview of a recommended email acknowledgement. It does not send emails. A production rollout will need a shared API and database, user identity and permissions, a defined NPI governance workflow, and an email service for receipts and meaningful status updates.

The first KPI also shows a YTD launched-ideas count based on the recorded launch date. Older saved ideas without a launch date use their last-updated date as a migration fallback. The pipeline donut displays an illustrative mix of in-progress, approved, declined, blocked, and launched statuses; these status counts are demo-only and are not linked to the saved ideas. The funding KPI shows the total funding requested and an illustrative £150,000 funding-approved YTD figure. The revenue and savings KPI cards also display YTD realised-value examples (£125,000 revenue and £48,000 savings). All seeded funding and realised values are clearly labelled illustrative demo values, not actual Tesco results, and are not inferred from annual estimates.

The Idea Coach uses local guided prompts to help shape problem and solution statements; it is not connected to an AI service. A live similarity check compares the draft's title, problem and solution with ideas saved in the current browser. When the submitter confirms a possible match, both submissions are kept and assigned to a shared idea cluster. This is not an organization-wide duplicate check; a shared database and approved AI service would be needed for multi-user production use.

Idea details include upvotes, downvotes and comments. A browser profile can vote on up to 10 distinct ideas, with one active vote per idea that can be changed or removed. Votes and comments are stored with the idea data in that browser's local storage; they are not shared across users or devices. Real community voting requires authenticated identities and shared backend storage.

The Resources section includes a business-case slide outline, a writing guide, and starter toolkits for each NPI phase. These are in-app guidance, not downloadable PPT files or approved Tesco templates; confirm formal materials and criteria with the NPI governance team.

The About the Hub page explains what the Innovation Hub is for, why it exists, and how ideas move through NPI. The Meet the NPI Core Team page describes the approval and sponsorship, coaching and mentoring, and governance roles, along with phase stakeholder groups. It uses role-based guidance only: named contacts, accountable approvers, and contact routes must be confirmed with the local NPI lead.

The local Tesco logo SVG is sourced from [Tesco PLC](https://www.tescoplc.com/media/svnf5ixc/tesco-logo.svg).

RAG readiness is derived from the current phase's exit criteria: red means not started, amber means some criteria are complete, and green means all criteria are complete and ready for the simulated gate decision. Commercialized ideas show green as live. This is a prototype indicator, not an official NPI risk rating.

The `backend/` directory remains from the previous Tabnine analytics project and is not used by this prototype.
