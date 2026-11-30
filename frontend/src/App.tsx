import { useEffect, useMemo, useState } from "react";
import type { FormEvent, ReactNode } from "react";

const stages = [
  "Ideation",
  "Validation",
  "Experimentation",
  "Incubation & Development",
  "Commercialization & Scaling"
] as const;

const phaseDetails = [
  {
    activities: ["Idea Generation", "Contextual Inquiry", "Idea Intake & Curation"],
    exitCriteria: ["Colleague Need / VOC", "Strategic Alignment"],
    stakeholders: "Product / Engineering / Programme"
  },
  {
    activities: ["Product Workshops", "Market Research", "Data Analysis"],
    exitCriteria: ["Measurable Benefits", "Technical Feasibility"],
    stakeholders: "Product / Engineering / Programme"
  },
  {
    activities: ["Prototyping", "POC", "Co-Creation"],
    exitCriteria: ["Usability Validated", "Pilot Approved"],
    stakeholders: "Product / Engineering / Programme"
  },
  {
    activities: ["Design & Build", "Pilot Rollout", "Store Readiness"],
    exitCriteria: ["Benefits Proven", "Rollout Readiness"],
    stakeholders: "Product / Engineering / Programme + BU Finance / Store Ops / Retail LT"
  },
  {
    activities: ["Scaled Rollout", "Business Benefits / KPIs", "Incentive Plans"],
    exitCriteria: ["Sustained Benefits", "Ops Ownership"],
    stakeholders: "BU Finance / Store Ops / Retail LT"
  }
] as const;

const categories = ["Product", "Process", "Customer experience", "Sustainability", "Other"];
const teams = ["STEP", "Availability", "Stock Surplus", "DRT", "Price", "Prod/Ops/Prog"] as const;
const illustrativeRealisedYtd = { revenue: 125_000, savings: 48_000 };
const illustrativeFundingApprovedYtd = 150_000;
const illustrativeMonthlyIdeaIntake = [
  { month: "Jun", periods: [1, 2] },
  { month: "Jul", periods: [2, 3] },
  { month: "Aug", periods: [2, 2] },
  { month: "Sep", periods: [3, 4] },
  { month: "Oct", periods: [3, 3] },
  { month: "Nov", periods: [4, 5] }
];
const illustrativeIdeaStatusCounts = [
  { id: "in-progress", label: "In progress", count: 5, color: "#4a93ca" },
  { id: "approved", label: "Approved", count: 2, color: "#47a477" },
  { id: "declined", label: "Declined", count: 1, color: "#e2231a" },
  { id: "blocked", label: "Blocked", count: 1, color: "#d99a31" },
  { id: "launched", label: "Launched", count: 1, color: "#7263b8" }
] as const;
type Stage = (typeof stages)[number];
type VoteDirection = "up" | "down";
type IdeaVote = { voterId: string; direction: VoteDirection };
type IdeaComment = { id: string; author: string; text: string; createdAt: string };
type Idea = {
  id: string;
  title: string;
  problem: string;
  solution: string;
  category: string;
  impact: string;
  anticipatedRevenue: number | null;
  anticipatedSavings: number | null;
  implementationCost: number | null;
  owner: string;
  team: string;
  stage: Stage;
  clusterId?: string | null;
  launchedAt?: string | null;
  votes?: IdeaVote[];
  comments?: IdeaComment[];
  gateChecks: boolean[][];
  approvedGates: number[];
  submittedAt: string;
  updatedAt: string;
};
type View = "Overview" | "About the Hub" | "All ideas" | "My ideas" | "Resources" | "Meet the NPI Core Team";
type ResourceSection = { heading: string; points: string[] };
type Resource = {
  id: string;
  title: string;
  format: string;
  description: string;
  sections: ResourceSection[];
};
type RagTone = "red" | "amber" | "green";
type RagStatus = { tone: RagTone; label: string };
type SimilarIdeaMatch = { idea: Idea; score: number };
type CoachSuggestion = { field: "problem" | "solution"; text: string };
type CoachMessage = {
  id: number;
  role: "assistant" | "user";
  text: string;
  suggestion?: CoachSuggestion;
};

const businessCaseResources: Resource[] = [
  {
    id: "business-case-ppt",
    title: "Business case presentation outline",
    format: "PPT slide outline",
    description: "A practical, slide-by-slide structure for presenting an idea for review.",
    sections: [
      { heading: "1 · Decision summary", points: ["Recommendation and decision requested", "Who is affected and why action is needed now"] },
      { heading: "2 · Need and strategic fit", points: ["Colleague or customer evidence / VOC", "Strategic alignment and the current-state baseline"] },
      { heading: "3 · Proposed solution and options", points: ["Recommended concept and alternatives considered", "Include a do-nothing option and key trade-offs"] },
      { heading: "4 · Benefits and financial case", points: ["Proposed annual Tesco revenue and anticipated cost savings", "Costs, assumptions, dependencies and confidence level"] },
      { heading: "5 · Feasibility and delivery", points: ["Technical feasibility, milestones and accountable owners", "Pilot approach, store readiness and rollout considerations"] },
      { heading: "6 · Risks and change impact", points: ["Key risks, mitigations and operational impacts", "People, process, technology and supplier dependencies"] },
      { heading: "7 · Measures of success", points: ["Business benefits / KPIs, baselines and targets", "Benefits owner, review cadence and sustainment plan"] },
      { heading: "8 · Gate recommendation", points: ["Evidence against the current phase exit criteria", "Decision, conditions, next steps and requested sponsorship"] }
    ]
  },
  {
    id: "business-case-guide",
    title: "How to write a business case",
    format: "Step-by-step guide",
    description: "Build a concise, evidence-based case that helps stakeholders make a clear decision.",
    sections: [
      { heading: "Start with the need", points: ["Describe the colleague or customer problem in plain language", "Use VOC, research or operational evidence—not assumptions alone"] },
      { heading: "Show strategic alignment", points: ["Connect the opportunity to business priorities", "Explain why this is the right time to act"] },
      { heading: "Compare the options", points: ["Describe the preferred approach and credible alternatives", "Include the consequences of doing nothing"] },
      { heading: "Make the value measurable", points: ["State proposed revenue, savings, costs and assumptions in GBP", "Separate estimates from validated Finance figures"] },
      { heading: "Prove delivery is realistic", points: ["Cover technical feasibility, delivery steps, risks and dependencies", "Identify owners and operational readiness needs"] },
      { heading: "End with a decision", points: ["Define success KPIs, benefit owners and how results will be sustained", "Ask for a specific decision and name the next gate"] }
    ]
  }
];

const phaseDocuments = [
  ["Idea brief & VOC summary", "Strategic alignment check"],
  ["Market research & data analysis", "Benefits and technical feasibility assessment"],
  ["Prototype / POC plan", "Usability and pilot test report"],
  ["Delivery plan & design/build brief", "Pilot rollout and store readiness checklist"],
  ["Scaled rollout plan", "Benefits / KPI tracker and operations handover"]
] as const;

function getGateStateForStage(stage: Stage): Pick<Idea, "gateChecks" | "approvedGates"> {
  const completedGates = stageIndex(stage);
  return {
    gateChecks: phaseDetails.slice(0, 4).map((phase, index) => phase.exitCriteria.map(() => index < completedGates)),
    approvedGates: Array.from({ length: completedGates }, (_, index) => index + 1)
  };
}

const seedIdeas: Idea[] = [
  {
    id: "IN-0248",
    title: "Smart replenishment alerts",
    problem: "Our retail partners often run out of high-velocity items before the next scheduled order.",
    solution: "Use sell-through signals to notify partners when stock is likely to run low.",
    category: "Product",
    impact: "Reduce stockouts by 20% and improve partner retention.",
    anticipatedRevenue: 250000,
    anticipatedSavings: 40000,
    implementationCost: 120000,
    owner: "Maya Chen",
    team: "STEP",
    stage: "Experimentation",
    ...getGateStateForStage("Experimentation"),
    submittedAt: "2026-10-19T10:00:00.000Z",
    updatedAt: "2026-11-25T10:00:00.000Z"
  },
  {
    id: "IN-0247",
    title: "One-click returns portal",
    problem: "Customers have to contact support to start a return, creating unnecessary delays.",
    solution: "Add a self-service returns flow to the customer account area.",
    category: "Customer experience",
    impact: "Lower support volume and make returns simpler for customers.",
    anticipatedRevenue: null,
    anticipatedSavings: 75000,
    implementationCost: 85000,
    owner: "Jordan Lee",
    team: "Availability",
    stage: "Validation",
    ...getGateStateForStage("Validation"),
    submittedAt: "2026-10-17T10:00:00.000Z",
    updatedAt: "2026-11-22T10:00:00.000Z"
  },
  {
    id: "IN-0246",
    title: "Reusable shipping inserts",
    problem: "Single-use protective inserts contribute to avoidable packaging waste.",
    solution: "Pilot a recyclable, right-sized insert for our top shipping lanes.",
    category: "Sustainability",
    impact: "Cut packaging waste while maintaining product protection.",
    anticipatedRevenue: null,
    anticipatedSavings: 30000,
    implementationCost: 70000,
    owner: "Alex Morgan",
    team: "Stock Surplus",
    stage: "Incubation & Development",
    ...getGateStateForStage("Incubation & Development"),
    submittedAt: "2026-10-12T10:00:00.000Z",
    updatedAt: "2026-11-20T10:00:00.000Z"
  },
  {
    id: "IN-0245",
    title: "Guided product setup",
    problem: "New customers need more help getting started with our product.",
    solution: "Create a short, role-based setup checklist inside the app.",
    category: "Product",
    impact: "Help new customers reach their first success sooner.",
    anticipatedRevenue: 100000,
    anticipatedSavings: null,
    implementationCost: 95000,
    owner: "Sam Rivera",
    team: "DRT",
    stage: "Incubation & Development",
    ...getGateStateForStage("Incubation & Development"),
    submittedAt: "2026-10-08T10:00:00.000Z",
    updatedAt: "2026-11-18T10:00:00.000Z"
  },
  {
    id: "IN-0244",
    title: "Weekly team handoff digest",
    problem: "Important project handoffs get buried across email and chat.",
    solution: "Send each team a concise digest of open handoffs every Monday.",
    category: "Process",
    impact: "Reduce missed actions and make ownership clearer.",
    anticipatedRevenue: null,
    anticipatedSavings: 12000,
    implementationCost: 35000,
    owner: "Taylor Brooks",
    team: "Price",
    stage: "Ideation",
    ...getGateStateForStage("Ideation"),
    submittedAt: "2026-10-05T10:00:00.000Z",
    updatedAt: "2026-11-16T10:00:00.000Z"
  },
  {
    id: "IN-0243",
    title: "Partner performance snapshot",
    problem: "Partners cannot easily see the metrics that matter most to their business.",
    solution: "Give partners a simple monthly performance summary in their portal.",
    category: "Customer experience",
    impact: "Improve partner engagement with clearer performance insights.",
    anticipatedRevenue: 175000,
    anticipatedSavings: null,
    implementationCost: 150000,
    owner: "Priya Patel",
    team: "STEP",
    stage: "Commercialization & Scaling",
    launchedAt: "2026-11-12T10:00:00.000Z",
    ...getGateStateForStage("Commercialization & Scaling"),
    submittedAt: "2026-09-24T10:00:00.000Z",
    updatedAt: "2026-11-12T10:00:00.000Z"
  }
];

const storageKey = "spark-ideas-v2";
const legacyStorageKey = "spark-ideas-v1";
const voterStorageKey = "spark-voter-v1";
const legacyStages: Record<string, Stage> = {
  "Idea submitted": "Ideation",
  "Initial screening": "Validation",
  Feasibility: "Experimentation",
  "Business case": "Incubation & Development",
  Development: "Incubation & Development",
  Launch: "Commercialization & Scaling"
};
type StoredIdea = Omit<Idea, "stage" | "gateChecks" | "approvedGates" | "anticipatedRevenue" | "anticipatedSavings" | "implementationCost" | "launchedAt"> & {
  stage: string;
  gateChecks?: boolean[][];
  approvedGates?: number[];
  anticipatedRevenue?: number | null;
  anticipatedSavings?: number | null;
  implementationCost?: number | null;
  launchedAt?: string | null;
};

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    lightbulb: <><path d="M9 18h6" /><path d="M10 22h4" /><path d="M8.2 14.5A7 7 0 1 1 15.8 14.5c-.9.7-1.3 1.4-1.5 2.5h-4.6c-.2-1.1-.6-1.8-1.5-2.5Z" /></>,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    check: <><path d="m5 12 4 4L19 6" /></>,
    spark: <><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-2-5.8L4 11l6-2.2L12 3Z" /><path d="m19 14 1 2.5 2.5 1-2.5 1L19 21l-1-2.5-2.5-1 2.5-1 1-2.5Z" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
    file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
    trophy: <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z" /><path d="M7 7H4v2a4 4 0 0 0 4 4M17 7h3v2a4 4 0 0 1-4 4" /><path d="M9 4V2h6v2" /></>,
    book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /><path d="M8 7h8M8 11h8" /></>,
    link: <><path d="M10 13a5 5 0 0 0 7.1 0l3-3A5 5 0 0 0 13 2.9l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.1 0l-3 3A5 5 0 0 0 11 21.1l1.7-1.7" /></>,
    up: <><path d="m5 12 7-7 7 7" /><path d="M12 19V5" /></>,
    down: <><path d="m19 12-7 7-7-7" /><path d="M12 5v14" /></>,
    message: <><path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 8.7 3.9a8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" /></>
  };
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name] ?? paths.spark}
    </svg>
  );
}

function getVoterId(): string {
  const savedId = window.localStorage.getItem(voterStorageKey);
  if (savedId) return savedId;
  const voterId = window.crypto.randomUUID();
  window.localStorage.setItem(voterStorageKey, voterId);
  return voterId;
}

function getVoteCount(idea: Idea, direction: VoteDirection): number {
  return (idea.votes ?? []).filter((vote) => vote.direction === direction).length;
}

function getStoredIdeas(): Idea[] {
  const saved = window.localStorage.getItem(storageKey);
  const legacySaved = window.localStorage.getItem(legacyStorageKey);
  if (!saved && !legacySaved) return seedIdeas;

  const savedIdeas = JSON.parse(saved ?? legacySaved ?? "[]") as StoredIdea[];
  const storedIdeas = savedIdeas.map((idea) => {
    const stage = legacyStages[idea.stage] ?? stages.find((candidate) => candidate === idea.stage);
    if (!stage) throw new Error(`Unknown saved NPI phase: ${idea.stage}`);

    const defaultGateState = getGateStateForStage(stage);
    const sampleIdea = seedIdeas.find((sample) => sample.id === idea.id);
    const gateChecks = idea.gateChecks;
    const hasValidGateChecks = gateChecks !== undefined
      && gateChecks.length === phaseDetails.length
      && gateChecks.every((checks, index) => checks.length === phaseDetails[index].exitCriteria.length);

    return {
      ...idea,
      stage,
      clusterId: idea.clusterId ?? null,
      launchedAt: idea.launchedAt === undefined
        ? sampleIdea?.launchedAt ?? (stage === "Commercialization & Scaling" ? idea.updatedAt : null)
        : idea.launchedAt,
      votes: Array.isArray(idea.votes) ? idea.votes : [],
      comments: Array.isArray(idea.comments) ? idea.comments : [],
      team: teams.find((team) => team === idea.team) ?? sampleIdea?.team ?? "Unassigned",
      gateChecks: hasValidGateChecks ? gateChecks : defaultGateState.gateChecks,
      approvedGates: idea.approvedGates ?? defaultGateState.approvedGates,
      anticipatedRevenue: idea.anticipatedRevenue ?? sampleIdea?.anticipatedRevenue ?? null,
      anticipatedSavings: idea.anticipatedSavings ?? sampleIdea?.anticipatedSavings ?? null,
      implementationCost: sampleIdea?.implementationCost ?? idea.implementationCost ?? null
    };
  });

  const ideasById = new Map(seedIdeas.map((idea) => [idea.id, idea]));
  for (const idea of storedIdeas) ideasById.set(idea.id, idea);
  return [...ideasById.values()].sort((first, second) => Date.parse(second.updatedAt) - Date.parse(first.updatedAt));
}

function stageIndex(stage: Stage): number {
  return stages.indexOf(stage);
}

function getIdeaRagStatus(idea: Idea): RagStatus {
  const currentStageIndex = stageIndex(idea.stage);
  if (currentStageIndex === stages.length - 1) return { tone: "green", label: "Live" };

  const checks = idea.gateChecks[currentStageIndex] ?? [];
  const completedChecks = checks.filter(Boolean).length;
  if (checks.length > 0 && completedChecks === checks.length) return { tone: "green", label: "Ready" };
  if (completedChecks > 0) return { tone: "amber", label: "In progress" };
  return { tone: "red", label: "Not started" };
}

const ideaStopWords = new Set([
  "a", "an", "and", "are", "as", "at", "be", "by", "for", "from", "how", "in",
  "is", "it", "of", "on", "or", "our", "the", "their", "this", "to", "we", "with",
  "idea", "ideas", "store", "stores", "colleague", "colleagues", "customer", "customers"
]);

function ideaTokens(value: string): Set<string> {
  return new Set(value.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(/\s+/).filter((word) => word.length > 2 && !ideaStopWords.has(word)));
}

function tokenSimilarity(first: Set<string>, second: Set<string>): number {
  if (first.size === 0 || second.size === 0) return 0;
  const overlap = [...first].filter((word) => second.has(word)).length;
  return (2 * overlap) / (first.size + second.size);
}

function findSimilarIdeas(title: string, problem: string, solution: string, ideas: Idea[]): SimilarIdeaMatch[] {
  const draftTokens = [ideaTokens(title), ideaTokens(problem), ideaTokens(solution)];
  if (draftTokens[0].size < 2 && draftTokens[1].size < 3 && draftTokens[2].size < 3) return [];

  const weights = [0.3, 0.5, 0.2];
  const hasContext = draftTokens[1].size >= 3 || draftTokens[2].size >= 3;
  const threshold = hasContext ? 0.34 : 0.62;

  return ideas
    .map((idea) => {
      const savedTokens = [ideaTokens(idea.title), ideaTokens(idea.problem), ideaTokens(idea.solution)];
      const comparisons = draftTokens.map((tokens, index) => ({
        score: tokenSimilarity(tokens, savedTokens[index]),
        weight: weights[index]
      })).filter((comparison, index) => draftTokens[index].size > 0 && savedTokens[index].size > 0);
      const totalWeight = comparisons.reduce((total, comparison) => total + comparison.weight, 0);
      const score = totalWeight === 0 ? 0 : comparisons.reduce((total, comparison) => total + comparison.score * comparison.weight, 0) / totalWeight;
      return { idea, score };
    })
    .filter((match) => match.score >= threshold)
    .sort((first, second) => second.score - first.score)
    .slice(0, 3);
}

function getCoachReply(prompt: string, problem: string, solution: string): Omit<CoachMessage, "id" | "role"> {
  const request = prompt.toLowerCase();
  if (/brainstorm|options|ideas|explore|what could/.test(request)) {
    if (!problem.trim()) {
      return { text: "Start with one real moment that feels harder than it should. Who is affected, what are they trying to do, and what gets in their way? I can help explore options once you add that context." };
    }
    return {
      text: "Try three angles: remove the step causing friction, simplify it, or help colleagues act earlier. Here’s a testable first draft you can adapt.",
      suggestion: { field: "solution", text: `Explore a small change that addresses: ${problem.trim().replace(/[.!?]+$/, "")}. Test it with the colleagues affected and measure one clear outcome.` }
    };
  }
  if (/solution|fix|approach|pilot/.test(request)) {
    const draft = (solution.trim() || "Pilot a small change that addresses the root cause for the colleagues affected.").replace(/[.!?]+$/, "");
    return {
      text: "A useful solution statement names the change, who will try it, and how you’ll learn whether it works.",
      suggestion: { field: "solution", text: `${draft} Start with a small pilot and measure the result against today's baseline.` }
    };
  }
  if (/impact|benefit|measure|value/.test(request)) {
    return { text: "Make the benefit observable: choose a baseline, one measure (such as time, waste, availability, or colleague effort), a target, and a review period. Keep estimates separate from validated Finance figures." };
  }
  if (/rewrite|word|write|clear|problem/.test(request)) {
    if (!problem.trim()) return { text: "Write a rough version of the problem in the form first. I can then help structure it around who is affected, what happens, and why it matters." };
    const draft = problem.trim().replace(/[.!?]+$/, "");
    return {
      text: "A clear problem statement says who is affected, what happens today, and why it matters. Edit the placeholders to fit what you’ve observed.",
      suggestion: { field: "problem", text: `At [store / context], ${draft}. This affects [colleagues / customers] and leads to [time, cost, availability, or experience impact].` }
    };
  }
  return { text: "I can help you brainstorm options, sharpen the problem statement, shape a small pilot, or make the impact measurable. Try one of the prompts below." };
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(value));
}

function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0
  }).format(value);
}

function readOptionalAmount(formData: FormData, name: string): number | null {
  const rawValue = formData.get(name);
  if (rawValue === null || rawValue === "") return null;
  if (typeof rawValue !== "string") throw new Error(`Expected a numeric value for ${name}.`);

  const amount = Number(rawValue);
  if (!Number.isFinite(amount) || amount < 0) throw new Error(`Enter a valid non-negative amount for ${name}.`);
  return amount;
}

function IdeaJourney({
  idea,
  onToggleCriterion,
  onApproveGate
}: {
  idea: Idea;
  onToggleCriterion: (idea: Idea, gateIndex: number, criterionIndex: number) => void;
  onApproveGate: (idea: Idea) => void;
}) {
  const currentStageIndex = stageIndex(idea.stage);
  const currentPhase = phaseDetails[currentStageIndex];
  const gateChecks = idea.gateChecks[currentStageIndex] ?? [];
  const readyCriteria = gateChecks.filter(Boolean).length;
  const ragStatus = getIdeaRagStatus(idea);
  const gateApproved = idea.approvedGates.includes(currentStageIndex + 1);
  const canApproveGate = gateChecks.length === currentPhase.exitCriteria.length && gateChecks.every(Boolean);

  return (
    <>
      <div className="detail-journey">
        <div className="detail-section-title"><strong>NPI journey</strong><span>Phase {currentStageIndex + 1} of {stages.length}</span></div>
        <div className="journey-track">
          {stages.map((stage, index) => (
            <div className={`journey-step ${index < currentStageIndex ? "complete" : index === currentStageIndex ? "current" : ""}`} key={stage}>
              <span className="journey-node">{index < currentStageIndex ? <Icon name="check" size={11} /> : <span>{index + 1}</span>}</span>
              <span>{stage}</span>
              {index < phaseDetails.length - 1 && <span className={`journey-gate-label ${idea.approvedGates.includes(index + 1) ? "gate-passed" : ""}`}>Gate {index + 1}{idea.approvedGates.includes(index + 1) && <Icon name="check" size={9} />}</span>}
            </div>
          ))}
        </div>
      </div>

      <section className="phase-card">
        <div className="detail-section-title"><strong>Phase activities</strong><span>{currentPhase.activities.length} activities</span></div>
        <div className="activity-list">
          {currentPhase.activities.map((activity) => <span key={activity}><span className="activity-dot" />{activity}</span>)}
        </div>
        <div className="phase-stakeholders">
          <span className="detail-label">KEY STAKEHOLDERS</span>
          <p>{currentPhase.stakeholders}</p>
        </div>
        <div className="governance-inline"><Icon name="spark" size={13} /> SCE LT supervision & sponsorship</div>
      </section>

      {currentStageIndex < phaseDetails.length - 1 ? (
        <section className="gate-review">
          <div className="gate-heading">
            <span className="gate-number">GATE {currentStageIndex + 1}</span>
            <strong>Exit criteria</strong>
            <span className="gate-progress">{readyCriteria}/{currentPhase.exitCriteria.length} complete</span>
            <span className={`rag-pill rag-${ragStatus.tone}`}><i />{ragStatus.label}</span>
          </div>
          <p>Complete these checks before the idea can move to {stages[currentStageIndex + 1]}.</p>
          <div className="gate-checklist">
            {currentPhase.exitCriteria.map((criterion, index) => (
              <label className="gate-check" key={criterion}>
                <input
                  type="checkbox"
                  checked={gateChecks[index] ?? false}
                  disabled={gateApproved}
                  onChange={() => onToggleCriterion(idea, currentStageIndex, index)}
                />
                <span className="gate-check-box"><Icon name="check" size={12} /></span>
                <span>{criterion}</span>
              </label>
            ))}
          </div>
          <div className="gate-footer">
            <span className="prototype-note">Prototype gate review · approvals are simulated</span>
            <button className="button-primary" disabled={!canApproveGate || gateApproved} onClick={() => onApproveGate(idea)}>
              {gateApproved ? `Gate ${currentStageIndex + 1} approved` : `Approve Gate ${currentStageIndex + 1} & continue`}
              {!gateApproved && <Icon name="arrow" size={15} />}
            </button>
          </div>
        </section>
      ) : (
        <section className="final-outcomes">
          <span className="detail-label">COMMERCIALIZATION OUTCOMES</span>
          <div>{currentPhase.exitCriteria.map((criterion) => <span key={criterion}><Icon name="check" size={13} />{criterion}</span>)}</div>
        </section>
      )}
    </>
  );
}

function getPhaseResource(index: number): Resource {
  const stage = stages[index];
  const phase = phaseDetails[index];
  return {
    id: `phase-${index + 1}`,
    title: `${stage} phase guide`,
    format: "Phase toolkit",
    description: `Activities, gate expectations and working documents for ${stage}.`,
    sections: [
      { heading: "Phase activities", points: [...phase.activities] },
      { heading: index < phaseDetails.length - 1 ? `Gate ${index + 1} exit criteria` : "Commercialization outcomes", points: [...phase.exitCriteria] },
      { heading: "Supporting documents", points: [...phaseDocuments[index]] },
      { heading: "Key stakeholders", points: [phase.stakeholders, "SCE LT supervision & sponsorship"] }
    ]
  };
}

function IdeaCoach({
  problem,
  solution,
  onApply
}: {
  problem: string;
  solution: string;
  onApply: (suggestion: CoachSuggestion) => void;
}) {
  const [messages, setMessages] = useState<CoachMessage[]>([
    { id: 0, role: "assistant", text: "Hi, I’m your Idea Coach. I can help clarify the problem, brainstorm options, or sharpen a small test. This prototype uses guided prompts; it doesn’t connect to an AI service." }
  ]);
  const [draft, setDraft] = useState("");

  function sendMessage(message: string) {
    const text = message.trim();
    if (!text) return;
    const reply = getCoachReply(text, problem, solution);
    setMessages((current) => [
      ...current,
      { id: current.length, role: "user", text },
      { id: current.length + 1, role: "assistant", ...reply }
    ]);
    setDraft("");
  }

  return (
    <section className="idea-coach" aria-label="Idea Coach">
      <div className="idea-coach-heading">
        <span className="coach-icon"><Icon name="spark" size={16} /></span>
        <div><strong>Idea Coach</strong><span>Guided ideation · local prototype</span></div>
        <span className="coach-local-label">No AI connection</span>
      </div>
      <div className="coach-transcript" aria-live="polite">
        {messages.map((message) => {
          const suggestion = message.suggestion;
          return (
            <div className={`coach-message coach-${message.role}`} key={message.id}>
              <p>{message.text}</p>
              {suggestion && <div className="coach-suggestion">
                <p>{suggestion.text}</p>
                <button type="button" className="text-button" onClick={() => onApply(suggestion)}>Use as {suggestion.field} <Icon name="arrow" size={13} /></button>
              </div>}
            </div>
          );
        })}
      </div>
      <div className="coach-prompt-chips">
        <button type="button" onClick={() => sendMessage("Help me brainstorm options")}>Brainstorm options</button>
        <button type="button" onClick={() => sendMessage("Help me improve the problem wording")}>Improve wording</button>
        <button type="button" onClick={() => sendMessage("How can I measure impact?")}>Measure impact</button>
      </div>
      <div className="coach-input-row">
        <input aria-label="Ask the Idea Coach" placeholder="Ask how to shape your idea..." value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); sendMessage(draft); } }} />
        <button type="button" className="coach-send" aria-label="Send message" disabled={!draft.trim()} onClick={() => sendMessage(draft)}><Icon name="arrow" size={15} /></button>
      </div>
    </section>
  );
}

function ResourceLibrary({ onOpen }: { onOpen: (resource: Resource) => void }) {
  return (
    <div className="resources-page">
      <section className="resources-intro">
        <div className="resources-intro-icon"><Icon name="book" size={21} /></div>
        <div><span className="eyebrow">TOOLS FOR EVERY STAGE</span><h2>Make the next step easier.</h2><p>Practical templates and guidance to help shape an idea, build the case and move through NPI.</p></div>
        <span className="resources-count">2 business case tools <i /> 5 phase guides</span>
      </section>

      <section className="resource-section">
        <div className="section-heading"><div><h2>Business case toolkit</h2><p>Turn the opportunity into a clear, evidence-led decision.</p></div></div>
        <div className="featured-resources">
          {businessCaseResources.map((resource, index) => (
            <article className="resource-card featured-resource" key={resource.id}>
              <div className={`resource-icon ${index === 0 ? "resource-icon-purple" : "resource-icon-blue"}`}><Icon name={index === 0 ? "file" : "lightbulb"} size={19} /></div>
              <span className="resource-format">{resource.format}</span>
              <h3>{resource.title}</h3>
              <p>{resource.description}</p>
              <button className="text-button" onClick={() => onOpen(resource)}>{index === 0 ? "Preview slide outline" : "Open writing guide"} <Icon name="arrow" size={14} /></button>
            </article>
          ))}
        </div>
      </section>

      <section className="resource-section phase-resource-section">
        <div className="section-heading"><div><h2>Guides by NPI phase</h2><p>Find the working documents and checks relevant to the idea’s current phase.</p></div></div>
        <div className="phase-resource-grid">
          {stages.map((stage, index) => (
            <article className="resource-card phase-resource-card" key={stage}>
              <div className="phase-resource-top"><span className="phase-resource-index">0{index + 1}</span><span className="resource-format">{index < 4 ? `GATE ${index + 1}` : "SCALE & SUSTAIN"}</span></div>
              <h3>{stage}</h3>
              <p>{phaseDetails[index].activities.join(" · ")}</p>
              <div className="phase-doc-list">{phaseDocuments[index].map((document) => <span key={document}><Icon name="file" size={13} />{document}</span>)}</div>
              <button className="text-button" onClick={() => onOpen(getPhaseResource(index))}>Open phase guide <Icon name="arrow" size={14} /></button>
            </article>
          ))}
        </div>
      </section>

      <aside className="resources-note"><Icon name="spark" size={15} /><span><strong>Starter guidance:</strong> Confirm templates and criteria with your NPI governance team before using them for formal approvals.</span></aside>
    </div>
  );
}

function HubAboutPage({ onNavigate }: { onNavigate: (view: View) => void }) {
  return (
    <div className="hub-info-page">
      <section className="hub-info-hero">
        <span className="hub-info-icon"><Icon name="spark" size={22} /></span>
        <div>
          <span className="eyebrow">A BETTER WAY TO MOVE IDEAS FORWARD</span>
          <h2>Every improvement starts with a colleague.</h2>
          <p>The Innovation Hub is a digital front door for Store Colleague eXperience ideas, and a place to follow their journey through NPI.</p>
        </div>
      </section>

      <section className="hub-info-grid" aria-label="What, why and how">
        <article className="hub-info-card">
          <span className="hub-info-card-icon"><Icon name="lightbulb" size={19} /></span>
          <span className="eyebrow">WHAT</span>
          <h3>A home for ideas</h3>
          <p>Capture a colleague or customer need, describe a possible improvement, and keep the idea visible as it is explored through five NPI phases.</p>
        </article>
        <article className="hub-info-card">
          <span className="hub-info-card-icon hub-why-icon"><Icon name="spark" size={19} /></span>
          <span className="eyebrow">WHY</span>
          <h3>Make good thinking count</h3>
          <p>Bring ideas into one place, connect them with the right expertise, and build evidence of the value they could create for colleagues, customers and operations.</p>
        </article>
        <article className="hub-info-card">
          <span className="hub-info-card-icon hub-how-icon"><Icon name="arrow" size={19} /></span>
          <span className="eyebrow">HOW</span>
          <h3>Shape, test and learn</h3>
          <p>Submit a clear problem and proposed solution, work with coaches to strengthen the case, then use phase evidence and gate reviews to guide next steps.</p>
        </article>
      </section>

      <section className="hub-how-section">
        <div className="section-heading">
          <div><h2>From first thought to real-world impact</h2><p>Follow the idea through the NPI journey, one evidence-led step at a time.</p></div>
        </div>
        <div className="hub-how-steps">
          <article className="hub-how-step"><span>01</span><div><h3>Share the opportunity</h3><p>Tell us what needs to improve, who it affects, and what better could look like.</p></div></article>
          <article className="hub-how-step"><span>02</span><div><h3>Connect and shape</h3><p>Use Idea Coach prompts and work with the right colleagues to refine the idea.</p></div></article>
          <article className="hub-how-step"><span>03</span><div><h3>Build the evidence</h3><p>Explore feasibility, benefits and readiness through the five NPI phases and decision gates.</p></div></article>
          <article className="hub-how-step"><span>04</span><div><h3>Track progress and learn</h3><p>Follow the idea, share what is learned, and make the next decision visible.</p></div></article>
        </div>
      </section>

      <aside className="hub-info-note"><Icon name="spark" size={15} /><span><strong>Prototype note:</strong> This browser-based prototype stores ideas locally. Cross-team tracking, formal gate approvals and email updates need a shared service and agreed NPI process.</span></aside>
      <div className="hub-info-actions">
        <button className="button-primary" onClick={() => onNavigate("All ideas")}><Icon name="lightbulb" size={16} /> Explore ideas</button>
        <button className="button-secondary" onClick={() => onNavigate("Meet the NPI Core Team")}>Meet the NPI Core Team</button>
      </div>
    </div>
  );
}

function NpiCoreTeamPage({ onNavigate }: { onNavigate: (view: View) => void }) {
  return (
    <div className="hub-info-page">
      <section className="hub-info-hero team-info-hero">
        <span className="hub-info-icon"><Icon name="trophy" size={22} /></span>
        <div>
          <span className="eyebrow">PEOPLE BEHIND THE PROGRESS</span>
          <h2>Meet the NPI Core Team</h2>
          <p>Different people help ideas get approved, coached and governed as they move from opportunity to impact.</p>
        </div>
      </section>

      <section className="npi-team-grid" aria-label="NPI team roles">
        <article className="npi-team-card">
          <span className="npi-team-icon npi-approval-icon"><Icon name="check" size={19} /></span>
          <span className="eyebrow">DECISIONS & SPONSORSHIP</span>
          <h3>Idea approvers and sponsors</h3>
          <p>Relevant sponsors and gate decision-makers review evidence, alignment and readiness, then agree whether an idea should progress, pause or change direction.</p>
          <div className="npi-role-detail"><strong>How they help</strong><span>Set direction, unblock decisions and connect ideas to business priorities. Accountable approvers depend on the phase and local governance.</span></div>
        </article>
        <article className="npi-team-card">
          <span className="npi-team-icon npi-coaching-icon"><Icon name="spark" size={19} /></span>
          <span className="eyebrow">IDEA DEVELOPMENT</span>
          <h3>Coaches and mentors</h3>
          <p>Product, Engineering and Programme colleagues—and the right operational or finance experts—help idea owners turn early thinking into a testable, evidence-led case.</p>
          <div className="npi-role-detail"><strong>How they help</strong><span>Clarify the need, explore options, test feasibility, shape benefits and prepare for the next gate.</span></div>
        </article>
        <article className="npi-team-card">
          <span className="npi-team-icon npi-governance-icon"><Icon name="file" size={19} /></span>
          <span className="eyebrow">FRAMEWORK & OVERSIGHT</span>
          <h3>Governance and programme team</h3>
          <p>The governance function helps keep the NPI framework, portfolio view and decision process clear and consistent across the idea journey.</p>
          <div className="npi-role-detail"><strong>How they help</strong><span>Coordinate phase expectations, evidence, review cadence and visibility of actions and decisions.</span></div>
        </article>
      </section>

      <section className="npi-stakeholders">
        <div className="section-heading"><div><h2>Bring in the right expertise at the right time</h2><p>Stakeholders vary by phase; use the NPI guide and local governance to confirm who needs to be involved.</p></div></div>
        <div className="npi-phase-list">
          <div><strong>Ideation to Experimentation</strong><span>Product · Engineering · Programme</span></div>
          <div><strong>Incubation & Development</strong><span>Product · Engineering · Programme · BU Finance · Store Ops · Retail LT</span></div>
          <div><strong>Commercialization & Scaling</strong><span>BU Finance · Store Ops · Retail LT</span></div>
        </div>
      </section>

      <aside className="hub-info-note"><Icon name="spark" size={15} /><span><strong>Role guide only:</strong> This prototype does not execute approvals or assign named owners. Confirm the accountable decision-makers and contact routes with your local NPI lead.</span></aside>
      <div className="hub-info-actions">
        <button className="button-primary" onClick={() => onNavigate("Resources")}><Icon name="book" size={16} /> Open NPI resources</button>
        <button className="button-secondary" onClick={() => onNavigate("All ideas")}>Browse all ideas</button>
      </div>
    </div>
  );
}

export function App() {
  const [ideas, setIdeas] = useState<Idea[]>(getStoredIdeas);
  const [voterId] = useState(getVoterId);
  const [view, setView] = useState<View>("Overview");
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All categories");
  const [selectedStage, setSelectedStage] = useState<Stage | null>(null);
  const [selectedIdea, setSelectedIdea] = useState<Idea | null>(null);
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [submittedIdea, setSubmittedIdea] = useState<Idea | null>(null);
  const [titleDraft, setTitleDraft] = useState("");
  const [problemDraft, setProblemDraft] = useState("");
  const [solutionDraft, setSolutionDraft] = useState("");
  const [pendingIdea, setPendingIdea] = useState<Idea | null>(null);
  const [duplicateMatches, setDuplicateMatches] = useState<SimilarIdeaMatch[]>([]);
  const [commentDraft, setCommentDraft] = useState("");

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(ideas));
  }, [ideas]);

  const visibleIdeas = useMemo(() => ideas.filter((idea) => {
    const matchesQuery = `${idea.title} ${idea.id} ${idea.owner} ${idea.team}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = categoryFilter === "All categories" || idea.category === categoryFilter;
    const matchesStage = selectedStage === null || idea.stage === selectedStage;
    const matchesView = view !== "My ideas" || idea.owner === "You";
    return matchesQuery && matchesCategory && matchesStage && matchesView;
  }), [categoryFilter, ideas, query, selectedStage, view]);
  const liveSimilarIdeas = useMemo(
    () => findSimilarIdeas(titleDraft, problemDraft, solutionDraft, ideas),
    [ideas, problemDraft, solutionDraft, titleDraft]
  );
  const hasDuplicateCheckDraft = ideaTokens(titleDraft).size >= 2 || ideaTokens(problemDraft).size >= 3 || ideaTokens(solutionDraft).size >= 3;
  const selectedClusterIdeas = selectedIdea?.clusterId
    ? ideas.filter((idea) => idea.clusterId === selectedIdea.clusterId && idea.id !== selectedIdea.id)
    : [];
  const submittedClusterRelatedCount = submittedIdea?.clusterId
    ? Math.max(ideas.filter((idea) => idea.clusterId === submittedIdea.clusterId).length - 1, 0)
    : 0;

  const stageCounts = stages.map((stage) => ideas.filter((idea) => idea.stage === stage).length);
  const activeCount = ideas.filter((idea) => idea.stage !== "Commercialization & Scaling").length;
  const startOfYear = new Date(new Date().getFullYear(), 0, 1).getTime();
  const now = Date.now();
  const ideasLaunchedYtd = ideas.filter(
    (idea) => idea.launchedAt !== null
      && idea.launchedAt !== undefined
      && Date.parse(idea.launchedAt) >= startOfYear
      && Date.parse(idea.launchedAt) <= now
  ).length;
  const illustrativeStatusTotal = illustrativeIdeaStatusCounts.reduce((total, status) => total + status.count, 0);
  const statusDonutCircumference = 2 * Math.PI * 37;
  let statusDonutOffset = 0;
  const statusDonutSegments = illustrativeIdeaStatusCounts.map((status) => {
    const segmentLength = status.count / illustrativeStatusTotal * statusDonutCircumference;
    const visibleLength = Math.max(segmentLength - 2, 0);
    const segment = {
      ...status,
      dashArray: `${visibleLength} ${statusDonutCircumference - visibleLength}`,
      dashOffset: -statusDonutOffset
    };
    statusDonutOffset += segmentLength;
    return segment;
  });
  const financialSummary = useMemo(() => ideas.reduce(
    (totals, idea) => ({
      revenue: totals.revenue + (idea.anticipatedRevenue ?? 0),
      savings: totals.savings + (idea.anticipatedSavings ?? 0),
      implementationCost: totals.implementationCost + (idea.implementationCost ?? 0)
    }),
    { revenue: 0, savings: 0, implementationCost: 0 }
  ), [ideas]);
  const teamIntake = useMemo(() => {
    const intake: { team: string; count: number }[] = teams.map((team) => ({
      team,
      count: ideas.filter((idea) => idea.team === team).length
    }));
    const unassignedCount = ideas.filter((idea) => !teams.some((team) => team === idea.team)).length;
    if (unassignedCount > 0) intake.push({ team: "Unassigned", count: unassignedCount });
    return intake.sort((first, second) => second.count - first.count);
  }, [ideas]);
  const votedIdeaCount = useMemo(
    () => ideas.filter((idea) => idea.votes?.some((vote) => vote.voterId === voterId)).length,
    [ideas, voterId]
  );
  const selectedIdeaVote = selectedIdea?.votes?.find((vote) => vote.voterId === voterId);
  const voteLimitReached = !selectedIdeaVote && votedIdeaCount >= 10;

  function updateIdea(updatedIdea: Idea) {
    setIdeas((current) => current.map((item) => item.id === updatedIdea.id ? updatedIdea : item));
    setSelectedIdea(updatedIdea);
  }

  function openIdeaDetail(idea: Idea) {
    setCommentDraft("");
    setSelectedIdea(idea);
  }

  function voteOnIdea(idea: Idea, direction: VoteDirection) {
    const votes = idea.votes ?? [];
    const currentVote = votes.find((vote) => vote.voterId === voterId);
    if (!currentVote && votedIdeaCount >= 10) return;

    const nextVotes = currentVote
      ? currentVote.direction === direction
        ? votes.filter((vote) => vote.voterId !== voterId)
        : votes.map((vote) => vote.voterId === voterId ? { ...vote, direction } : vote)
      : [...votes, { voterId, direction }];
    const updatedIdea = { ...idea, votes: nextVotes };

    setIdeas((current) => current.map((item) => item.id === idea.id ? updatedIdea : item));
    setSelectedIdea(updatedIdea);
  }

  function addIdeaComment(idea: Idea) {
    const text = commentDraft.trim();
    if (!text || text.length > 500) return;

    const comment: IdeaComment = {
      id: window.crypto.randomUUID(),
      author: "You",
      text,
      createdAt: new Date().toISOString()
    };
    const updatedIdea = { ...idea, comments: [...(idea.comments ?? []), comment] };
    setIdeas((current) => current.map((item) => item.id === idea.id ? updatedIdea : item));
    setSelectedIdea(updatedIdea);
    setCommentDraft("");
  }

  function toggleGateCriterion(idea: Idea, gateIndex: number, criterionIndex: number) {
    if (idea.approvedGates.includes(gateIndex + 1)) return;
    const gateChecks = idea.gateChecks.map((checks) => [...checks]);
    gateChecks[gateIndex][criterionIndex] = !gateChecks[gateIndex][criterionIndex];
    updateIdea({ ...idea, gateChecks, updatedAt: new Date().toISOString() });
  }

  function approveGate(idea: Idea) {
    const currentStageIndex = stageIndex(idea.stage);
    if (currentStageIndex >= phaseDetails.length - 1) return;
    const checks = idea.gateChecks[currentStageIndex];
    if (!checks || checks.some((isComplete) => !isComplete)) return;

    const now = new Date().toISOString();
    const nextStage = stages[currentStageIndex + 1];
    const updatedIdea = {
      ...idea,
      stage: nextStage,
      launchedAt: nextStage === "Commercialization & Scaling" ? now : idea.launchedAt,
      approvedGates: [...idea.approvedGates, currentStageIndex + 1],
      updatedAt: now
    };
    updateIdea(updatedIdea);
  }

  function openIdeaForm() {
    setTitleDraft("");
    setProblemDraft("");
    setSolutionDraft("");
    setShowForm(true);
  }

  function applyCoachSuggestion(suggestion: CoachSuggestion) {
    if (suggestion.field === "problem") setProblemDraft(suggestion.text);
    if (suggestion.field === "solution") setSolutionDraft(suggestion.text);
  }

  function saveIdea(idea: Idea, matches: SimilarIdeaMatch[] = []) {
    const matchedIds = new Set(matches.map((match) => match.idea.id));
    const matchedClusterIds = new Set(matches.map((match) => match.idea.clusterId ?? match.idea.id));
    const clusterId = matches.length > 0 ? matches[0].idea.clusterId ?? matches[0].idea.id : null;
    const now = new Date().toISOString();
    const savedIdea = { ...idea, clusterId, votes: idea.votes ?? [], comments: idea.comments ?? [] };

    setIdeas((current) => [
      savedIdea,
      ...current.map((existing) => {
        const isMatchedIdea = matchedIds.has(existing.id);
        const belongsToMatchedCluster = existing.clusterId !== null
          && existing.clusterId !== undefined
          && matchedClusterIds.has(existing.clusterId);
        if (!isMatchedIdea && !belongsToMatchedCluster) return existing;
        return { ...existing, clusterId: clusterId ?? existing.clusterId ?? existing.id, updatedAt: now };
      })
    ]);
    setShowForm(false);
    setPendingIdea(null);
    setDuplicateMatches([]);
    setSubmittedIdea(savedIdea);
  }

  function submitIdea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const now = new Date().toISOString();
    const idea: Idea = {
      id: `IN-${String(ideas.reduce((max, item) => Math.max(max, Number(item.id.slice(3)) || 0), 248) + 1).padStart(4, "0")}`,
      title: String(formData.get("title")).trim(),
      problem: String(formData.get("problem")).trim(),
      solution: String(formData.get("solution")).trim(),
      category: String(formData.get("category")),
      impact: String(formData.get("impact")).trim(),
      anticipatedRevenue: readOptionalAmount(formData, "anticipatedRevenue"),
      anticipatedSavings: readOptionalAmount(formData, "anticipatedSavings"),
      implementationCost: readOptionalAmount(formData, "implementationCost"),
      owner: "You",
      team: String(formData.get("team")),
      stage: "Ideation",
      clusterId: null,
      launchedAt: null,
      ...getGateStateForStage("Ideation"),
      submittedAt: now,
      updatedAt: now
    };
    const matches = findSimilarIdeas(idea.title, idea.problem, idea.solution, ideas);
    if (matches.length > 0) {
      setPendingIdea(idea);
      setDuplicateMatches(matches);
      return;
    }
    saveIdea(idea);
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setView("Overview"); }}>
          <img className="tesco-logo" src="tesco-logo.svg" alt="Tesco" />
          <span className="brand-separator" aria-hidden="true">|</span>
          <span className="brand-copy"><strong>Store Colleague eXperience</strong><small>Innovation Hub</small></span>
        </a>
        <div className="workspace-label">WORKSPACE</div>
        <nav className="main-nav" aria-label="Main navigation">
          {(["Overview", "About the Hub", "All ideas", "My ideas", "Resources", "Meet the NPI Core Team"] as View[]).map((item) => (
            <button key={item} aria-label={item} className={`nav-item ${view === item ? "active" : ""}`} onClick={() => { setView(item); setSelectedStage(null); }}>
              <Icon name={item === "Overview" ? "grid" : item === "About the Hub" ? "spark" : item === "All ideas" ? "lightbulb" : item === "Resources" ? "book" : item === "Meet the NPI Core Team" ? "trophy" : "file"} />
              <span>{item}</span>
              {item === "All ideas" && <span className="nav-count">{ideas.length}</span>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <span className="tip-icon"><Icon name="spark" size={16} /></span>
            <strong>Good ideas start here.</strong>
            <p>Every big change begins with someone speaking up.</p>
            <button onClick={openIdeaForm}>Share an idea <Icon name="arrow" size={15} /></button>
          </div>
          <div className="profile">
            <div className="avatar">TK</div>
            <div className="profile-copy"><strong>Tarun Karmakar</strong><span>Product team</span></div>
            <span className="profile-menu">···</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{view}</strong></div>
          <div className="topbar-actions">
            {!["Resources", "About the Hub", "Meet the NPI Core Team"].includes(view) && <label className="search-box">
              <Icon name="search" size={17} />
              <input aria-label="Search ideas" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ideas..." />
              <kbd>⌘ K</kbd>
            </label>}
            <button className="icon-button notification-button" aria-label="Notifications"><Icon name="bell" size={18} /><span /></button>
            <div className="avatar small-avatar">TK</div>
          </div>
        </header>

        <div className="content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" /> INNOVATION, IN MOTION</div>
              <h1>{view === "Overview" ? <>Ideas become <span>impact.</span></> : view}</h1>
              <p>{view === "Overview" ? "A home for bold thinking, better ways of working, and what comes next." : view === "About the Hub" ? "What this hub is for, why it matters, and how ideas move forward." : view === "My ideas" ? "Follow the ideas you’ve brought to life." : view === "Resources" ? "Guidance and tools to support your idea through every NPI phase." : view === "Meet the NPI Core Team" ? "The people and functions who help ideas progress through NPI." : "Explore ideas from across the team and follow their journey."}</p>
            </div>
            <button className="button-primary" onClick={openIdeaForm}><Icon name="plus" size={18} /> Submit an idea</button>
          </section>

          {view === "About the Hub" ? <HubAboutPage onNavigate={setView} /> : view === "Meet the NPI Core Team" ? <NpiCoreTeamPage onNavigate={setView} /> : view === "Resources" ? <ResourceLibrary onOpen={setSelectedResource} /> : <>
          <section className="metrics-grid" aria-label="Idea metrics">
            <article className="metric-card idea-intake-card">
              <div className="metric-top"><span className="metric-icon purple"><Icon name="lightbulb" size={18} /></span><span className="metric-caption">ALL TIME</span></div>
              <div className="idea-intake-summary">
                <div>
                  <div className="metric-number">{ideas.length}<span className="metric-change">+3 this month</span></div>
                  <div className="metric-label">Ideas shared</div>
                </div>
                <div className="idea-monthly-trend" role="img" aria-label={`Illustrative monthly idea intake for 2026: ${illustrativeMonthlyIdeaIntake.map(({ month, periods }) => `${month} ${periods.reduce((sum, count) => sum + count, 0)}`).join(", ")}`}>
                  <span className="idea-monthly-caption">ILLUSTRATIVE · 2026</span>
                  <div className="idea-monthly-bars">
                    {illustrativeMonthlyIdeaIntake.map(({ month, periods }) => (
                      <div className="idea-month-column" key={month} title={`${month}: ${periods.reduce((sum, count) => sum + count, 0)} ideas`}>
                        <div className="idea-month-pair">
                          {periods.map((count, index) => <i key={index} style={{ height: `${count * 3.5}px` }} />)}
                        </div>
                        <span>{month}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="idea-launch-ytd"><strong>{ideasLaunchedYtd}</strong><span>Ideas launched YTD</span></div>
            </article>
            <article className="metric-card pipeline-status-card">
              <div className="metric-top"><span className="metric-icon blue"><Icon name="clock" size={18} /></span><span className="metric-caption">IN THE PIPELINE</span></div>
              <div className="pipeline-status-layout">
                <div>
                  <div className="metric-number">{activeCount}<span className="metric-context">ideas in progress</span></div>
                  <div className="metric-label">Moving forward</div>
                </div>
                <svg className="status-donut" viewBox="0 0 100 100" role="img" aria-label="Illustrative idea status mix. Hover over each segment for details.">
                  <circle className="status-donut-track" cx="50" cy="50" r="37" />
                  {statusDonutSegments.map((status) => (
                    <circle
                      className="status-donut-segment"
                      key={status.id}
                      cx="50"
                      cy="50"
                      r="37"
                      fill="none"
                      stroke={status.color}
                      strokeWidth="12"
                      strokeDasharray={status.dashArray}
                      strokeDashoffset={status.dashOffset}
                      transform="rotate(-90 50 50)"
                      tabIndex={0}
                      aria-label={`${status.label}: ${status.count} ideas (illustrative)`}
                    >
                      <title>{`${status.label}: ${status.count} ideas (illustrative)`}</title>
                    </circle>
                  ))}
                  <text className="status-donut-total" x="50" y="48">{illustrativeStatusTotal}</text>
                  <text className="status-donut-caption" x="50" y="59">ideas</text>
                </svg>
              </div>
              <div className="status-legend-heading">ILLUSTRATIVE STATUS MIX</div>
              <div className="status-legend">
                {illustrativeIdeaStatusCounts.map((status) => (
                  <div className="status-legend-item" key={status.id} title={`${status.label}: ${status.count} ideas (illustrative)`}>
                    <i style={{ backgroundColor: status.color }} />
                    <span>{status.label}</span>
                    <strong>{status.count}</strong>
                  </div>
                ))}
              </div>
            </article>
            <article className="metric-card funding-metric">
              <div className="metric-top"><span className="metric-icon amber"><Icon name="file" size={17} /></span><span className="metric-caption">ONE-OFF · GBP</span></div>
              <div className="metric-number">{formatCurrency(financialSummary.implementationCost)}</div>
              <div className="metric-label">Funding requested</div>
              <div className="funding-approved-row"><span>Funding approved YTD</span><strong>{formatCurrency(illustrativeFundingApprovedYtd)}</strong></div>
              <div className="metric-note">Illustrative demo only</div>
            </article>
            <article className="metric-card financial-metric">
              <div className="metric-top"><span className="metric-icon green"><Icon name="spark" size={17} /></span><span className="metric-caption">GBP / YEAR</span></div>
              <div className="metric-number">{formatCurrency(financialSummary.revenue)}</div>
              <div className="metric-label">Proposed Tesco revenue</div>
              <div className="financial-realised-row"><span>Realised value YTD <small>(accumulated)</small></span><strong>{formatCurrency(illustrativeRealisedYtd.revenue)}</strong></div>
              <div className="metric-note">Illustrative demo only</div>
            </article>
            <article className="metric-card financial-metric">
              <div className="metric-top"><span className="metric-icon amber"><Icon name="clock" size={17} /></span><span className="metric-caption">GBP / YEAR</span></div>
              <div className="metric-number">{formatCurrency(financialSummary.savings)}</div>
              <div className="metric-label">Anticipated cost savings</div>
              <div className="financial-realised-row"><span>Realised value YTD <small>(accumulated)</small></span><strong>{formatCurrency(illustrativeRealisedYtd.savings)}</strong></div>
              <div className="metric-note">Illustrative demo only</div>
            </article>
            <article className="metric-card team-board-card">
              <div className="team-card-heading"><span className="metric-icon purple"><Icon name="trophy" size={17} /></span><div><strong>Team sparkboard</strong><span>All-time idea intake</span></div></div>
              <div className="team-mini-grid">
                {teamIntake.map((team) => {
                  const rank = teamIntake.findIndex((entry) => entry.count === team.count) + 1;
                  const isLeading = rank === 1 && team.count > 0;
                  return (
                    <div className={`team-mini-item ${isLeading ? "team-mini-leading" : ""}`} key={team.team} title={`${team.team}: ${team.count} ideas, ${team.count * 10} sparks`}>
                      <span className="team-mini-rank">{rank}</span>
                      <strong>{team.team}</strong>
                      <span className="team-mini-count">{team.count}<small>{team.count === 1 ? " idea" : " ideas"}</small></span>
                    </div>
                  );
                })}
              </div>
              <div className="team-card-footer"><Icon name="spark" size={12} /> 10 sparks per idea shared</div>
            </article>
          </section>
          <p className="financial-disclaimer">Funding requested totals one-off implementation estimates; approved YTD, realised YTD and seeded costs are illustrative demo values, not actual results. Annual estimates are not Finance-validated and may overlap.</p>
          <div className="rag-legend" aria-label="RAG gate readiness legend">
            <strong>Gate readiness</strong>
            <span className="rag-legend-item"><i className="rag-dot rag-dot-red" />Not started</span>
            <span className="rag-legend-item"><i className="rag-dot rag-dot-amber" />In progress</span>
            <span className="rag-legend-item"><i className="rag-dot rag-dot-green" />Ready / live</span>
            <span className="rag-legend-help">Based on current-phase checks; green also marks scaled ideas</span>
          </div>

          {view === "Overview" && <section className="pipeline-card">
            <div className="section-heading pipeline-heading">
              <div><h2>The NPI journey</h2><p>Five phases, four decision gates, one path to impact</p></div>
              <span className="stage-count">{stages.length} phases</span>
            </div>
            <div className="pipeline">
              {stages.map((stage, index) => (
                <button className={`pipeline-stage ${selectedStage === stage ? "stage-selected" : ""}`} key={stage} onClick={() => { setView("All ideas"); setCategoryFilter("All categories"); setSelectedStage(stage); }}>
                  <div className="pipeline-top"><span className={`stage-dot ${index < 2 ? "dot-purple" : index === 2 ? "dot-blue" : index === 3 ? "dot-amber" : "dot-green"}`}>{index === 0 ? <Icon name="lightbulb" size={14} /> : index === stages.length - 1 ? <Icon name="check" size={14} /> : <span>{index + 1}</span>}</span><span className="stage-total">{stageCounts[index]}</span></div>
                  <span className="stage-name">{stage}</span>
                  <span className="stage-description">{phaseDetails[index].activities.slice(0, 2).join(" · ")}</span>
                  {index < stages.length - 1 && <span className="pipeline-gate">Gate {index + 1}</span>}
                  {index < stages.length - 1 && <span className="stage-connector" />}
                </button>
              ))}
            </div>
            <div className="governance-note"><Icon name="spark" size={14} /><span><strong>Governance:</strong> SCE LT supervision & sponsorship across all phases</span></div>
          </section>}

          <section className="ideas-section">
            <div className="section-heading ideas-heading">
              <div><h2>{view === "My ideas" ? "Your ideas" : selectedStage ? `Ideas in ${selectedStage}` : "Ideas in motion"}</h2><p>{view === "Overview" ? "The latest thinking from across the team" : `${visibleIdeas.length} ${visibleIdeas.length === 1 ? "idea" : "ideas"} to explore`}</p></div>
              <div className="list-controls">
                <label className="select-wrap"><span className="sr-only">Filter by category</span><select value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option>All categories</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
                {selectedStage && <button className="filter-chip" onClick={() => setSelectedStage(null)}>{selectedStage}<Icon name="close" size={12} /></button>}
                <button className="text-button" onClick={() => { setView("All ideas"); setCategoryFilter("All categories"); setSelectedStage(null); }}>View all <Icon name="arrow" size={15} /></button>
              </div>
            </div>
            <div className="ideas-table">
              <div className="table-header"><span>IDEA</span><span>OWNER</span><span>NPI STAGE</span><span>GATE RAG</span><span>LAST UPDATED</span><span /></div>
              {visibleIdeas.slice(0, view === "Overview" ? 5 : undefined).map((idea) => (
                <button className="idea-row" key={idea.id} onClick={() => openIdeaDetail(idea)}>
                  <span className="idea-cell">
                    <span className={`idea-category-icon cat-${idea.category.toLowerCase().replace(/ /g, "-")}`}><Icon name="lightbulb" size={17} /></span>
                    <span className="idea-title-wrap"><strong>{idea.title}</strong><span>{idea.id}<i />{idea.category}{idea.clusterId && <><i /><span className="cluster-list-tag">Related group</span></>}<i /><span className="idea-engagement-summary">↑ {getVoteCount(idea, "up")} · ↓ {getVoteCount(idea, "down")} · {idea.comments?.length ?? 0} {(idea.comments?.length ?? 0) === 1 ? "comment" : "comments"}</span></span></span>
                  </span>
                  <span className="owner-cell"><span className="owner-avatar">{idea.owner.split(" ").map((word) => word[0]).join("")}</span>{idea.owner}</span>
                  <span className={`stage-pill pill-${stageIndex(idea.stage)}`}>{idea.stage}</span>
                  <span className="rag-status-cell"><span className={`rag-pill rag-${getIdeaRagStatus(idea).tone}`}><i />{getIdeaRagStatus(idea).label}</span></span>
                  <span className="updated-cell">{formatDate(idea.updatedAt)}</span>
                  <span className="row-arrow"><Icon name="arrow" size={16} /></span>
                </button>
              ))}
              {visibleIdeas.length === 0 && <div className="empty-state"><span className="empty-icon"><Icon name="search" size={22} /></span><strong>No ideas found</strong><p>Try changing your search or category filter.</p><button className="text-button" onClick={() => { setQuery(""); setCategoryFilter("All categories"); setSelectedStage(null); }}>Clear filters</button></div>}
            </div>
          </section>
          <footer className="footer"><span>Made for people who make things better.</span><span><span className="footer-dot" /> NPI framework <span className="footer-divider">·</span> v1.0</span></footer>
          </>}
        </div>
      </main>

      {submittedIdea && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSubmittedIdea(null); }}>
        <section className="modal confirmation-modal" role="dialog" aria-modal="true" aria-labelledby="confirmation-title">
          <div className="confirmation-header">
            <span className="confirmation-success"><Icon name="check" size={22} /></span>
            <button className="close-button" onClick={() => setSubmittedIdea(null)} aria-label="Close"><Icon name="close" /></button>
          </div>
          <span className="eyebrow">SUBMISSION RECEIVED</span>
          <h2 id="confirmation-title">Your idea is in the pipeline.</h2>
          <p className="confirmation-lead">Thanks for sharing. We’ve saved your idea and started its NPI journey.</p>
          {submittedIdea.clusterId && <p className="cluster-confirmation-note">Grouped with {submittedClusterRelatedCount} related {submittedClusterRelatedCount === 1 ? "idea" : "ideas"}. Each submission remains separate.</p>}

          <div className="confirmation-reference">
            <div><span>TRACKING ID</span><strong>{submittedIdea.id}</strong></div>
            <span className="stage-pill pill-0">Ideation</span>
            <span className="confirmation-date">Submitted {formatDate(submittedIdea.submittedAt)}</span>
          </div>

          <section className="next-steps">
            <h3>What happens next</h3>
            <div className="next-step"><span>1</span><div><strong>Initial review</strong><p>Product, Engineering and Programme stakeholders review colleague need and strategic alignment.</p></div></div>
            <div className="next-step"><span>2</span><div><strong>Gate 1 decision</strong><p>If the idea meets the exit criteria, it can move into Validation. The team may contact you for more context.</p></div></div>
            <div className="next-step"><span>3</span><div><strong>Follow your idea</strong><p>Check its phase, gate progress and latest updates any time in My ideas.</p></div></div>
          </section>

          <section className="email-preview">
            <div className="email-preview-heading">
              <span className="email-icon"><Icon name="file" size={16} /></span>
              <div><strong>Email acknowledgement</strong><span>Recommended production notification</span></div>
              <span className="email-status">Preview</span>
            </div>
            <div className="email-subject"><span>Subject</span><strong>Idea received: {submittedIdea.id} — {submittedIdea.title}</strong></div>
            <p>In production, a receipt with this tracking ID and a link to your idea would be sent to your company email. Follow-up emails should be reserved for gate decisions, phase changes and requests for information.</p>
            <div className="email-prototype-note">Email delivery is not connected in this prototype.</div>
          </section>

          <div className="confirmation-actions">
            <button className="button-secondary" onClick={() => { setSubmittedIdea(null); setView("Overview"); }}>Back to overview</button>
            <button className="button-primary" onClick={() => { setSelectedIdea(submittedIdea); setSubmittedIdea(null); }}>View idea progress <Icon name="arrow" size={15} /></button>
          </div>
        </section>
      </div>}

      {showForm && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowForm(false); }}>
        <section className="modal form-modal" role="dialog" aria-modal="true" aria-labelledby="form-title">
          <div className="modal-head"><div className="modal-icon"><Icon name="spark" size={20} /></div><button className="close-button" onClick={() => setShowForm(false)} aria-label="Close"><Icon name="close" /></button></div>
          <div className="form-intro"><span className="eyebrow">YOUR NEXT BIG IDEA</span><h2 id="form-title">Let’s make it happen.</h2><p>A few details are all it takes to get your idea into the NPI pipeline. You can always add more later.</p></div>
          <form onSubmit={submitIdea}>
            <IdeaCoach problem={problemDraft} solution={solutionDraft} onApply={applyCoachSuggestion} />
            {hasDuplicateCheckDraft && <aside className={`duplicate-check ${liveSimilarIdeas.length > 0 ? "duplicate-check-found" : ""}`} role="status">
              <span className="duplicate-check-icon"><Icon name={liveSimilarIdeas.length > 0 ? "link" : "search"} size={15} /></span>
              <div className="duplicate-check-copy">
                <strong>{liveSimilarIdeas.length > 0 ? `Possible similar idea${liveSimilarIdeas.length === 1 ? "" : "s"} found` : "No close matches found"}</strong>
                <p>Checks {ideas.length} ideas saved in this browser only. We’ll confirm possible matches before submission.</p>
                {liveSimilarIdeas.length > 0 && <ul>{liveSimilarIdeas.map(({ idea, score }) => <li key={idea.id}><strong>{idea.title}</strong><span>{idea.id} · {Math.round(score * 100)}% match</span></li>)}</ul>}
              </div>
            </aside>}
            <label className="form-field">What’s your idea called? <span>*</span><input name="title" value={titleDraft} onChange={(event) => setTitleDraft(event.target.value)} placeholder="Give your idea a memorable name" required maxLength={90} /></label>
            <div className="form-grid">
              <label className="form-field">Which team are you on? <span>*</span><select name="team" required defaultValue=""><option value="" disabled>Select your team</option>{teams.map((team) => <option key={team}>{team}</option>)}</select></label>
              <label className="form-field">Where does it fit? <span>*</span><select name="category" required defaultValue=""><option value="" disabled>Select a category</option>{categories.map((category) => <option key={category}>{category}</option>)}</select></label>
            </div>
            <label className="form-field">What problem or opportunity have you noticed? <span>*</span><textarea name="problem" value={problemDraft} onChange={(event) => setProblemDraft(event.target.value)} placeholder="Tell us what’s happening today and who it affects..." required rows={3} maxLength={600} /></label>
            <label className="form-field">What’s your proposed solution? <span>*</span><textarea name="solution" value={solutionDraft} onChange={(event) => setSolutionDraft(event.target.value)} placeholder="Describe how your idea could make things better..." required rows={3} maxLength={600} /></label>
            <label className="form-field">What could the impact be? <span className="optional">(optional)</span><textarea name="impact" placeholder="Think about customers, teammates, time, cost, or sustainability..." rows={2} maxLength={400} /></label>
            <div className="financial-form-section">
              <div className="financial-form-heading"><strong>Anticipated financial impact</strong><span>Optional · estimates in GBP</span></div>
              <div className="form-grid">
                <label className="form-field">Proposed annual revenue for Tesco<input name="anticipatedRevenue" type="number" min="0" step="1" placeholder="e.g. 250000" /></label>
                <label className="form-field">Anticipated annual cost savings<input name="anticipatedSavings" type="number" min="0" step="1" placeholder="e.g. 50000" /></label>
                <label className="form-field">Estimated implementation cost (one-off lump sum)<input name="implementationCost" type="number" min="0" step="1" placeholder="e.g. 25000" /></label>
              </div>
              <p className="financial-form-note">Enter annual estimates and a one-off implementation cost in GBP. Leave blank if unknown; Finance will validate estimates as the idea progresses.</p>
            </div>
            <div className="form-footer"><span><span className="required-star">*</span> Required fields</span><div><button type="button" className="button-secondary" onClick={() => setShowForm(false)}>Cancel</button><button type="submit" className="button-primary"><Icon name="spark" size={16} /> Submit idea</button></div></div>
          </form>
        </section>
      </div>}

      {pendingIdea && <div className="modal-backdrop duplicate-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) { setPendingIdea(null); setDuplicateMatches([]); } }}>
        <section className="modal duplicate-modal" role="dialog" aria-modal="true" aria-labelledby="duplicate-title">
          <div className="modal-head"><div className="modal-icon"><Icon name="link" size={19} /></div><button className="close-button" onClick={() => { setPendingIdea(null); setDuplicateMatches([]); }} aria-label="Close duplicate warning"><Icon name="close" /></button></div>
          <span className="eyebrow">SIMILAR IDEAS CHECK</span>
          <h2 id="duplicate-title">This may already be in motion.</h2>
          <p className="duplicate-modal-lead">We found ideas with similar titles or descriptions in this browser. Review them before continuing.</p>
          <div className="duplicate-match-list">
            {duplicateMatches.map(({ idea, score }) => <article key={idea.id}>
              <span className="duplicate-match-icon"><Icon name="lightbulb" size={16} /></span>
              <div><strong>{idea.title}</strong><span>{idea.id} · {idea.stage} · {Math.round(score * 100)}% text similarity</span></div>
            </article>)}
          </div>
          <div className="cluster-explanation"><strong>If you continue:</strong> your idea will be saved as its own submission and grouped with these ideas under a shared theme. Existing submissions won’t be merged or overwritten.</div>
          <p className="duplicate-local-note">This check only searches ideas saved in this browser; it cannot see submissions from other users or computers.</p>
          <div className="duplicate-actions">
            <button className="button-secondary" onClick={() => { setPendingIdea(null); setDuplicateMatches([]); }}>Go back and edit</button>
            <button className="button-primary" onClick={() => saveIdea(pendingIdea, duplicateMatches)}>Submit &amp; group ideas <Icon name="arrow" size={15} /></button>
          </div>
        </section>
      </div>}

      {selectedResource && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedResource(null); }}>
        <section className="modal resource-modal" role="dialog" aria-modal="true" aria-labelledby="resource-title">
          <div className="modal-head"><div className="modal-icon"><Icon name="file" size={19} /></div><button className="close-button" onClick={() => setSelectedResource(null)} aria-label="Close"><Icon name="close" /></button></div>
          <span className="resource-format resource-modal-format">{selectedResource.format}</span>
          <h2 id="resource-title">{selectedResource.title}</h2>
          <p className="resource-modal-description">{selectedResource.description}</p>
          <div className="resource-modal-sections">
            {selectedResource.sections.map((section) => <section key={section.heading}>
              <h3>{section.heading}</h3>
              <ul>{section.points.map((point) => <li key={point}>{point}</li>)}</ul>
            </section>)}
          </div>
          <p className="resource-modal-note">This is starter guidance for the prototype, not an approved company template.</p>
        </section>
      </div>}

      {selectedIdea && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedIdea(null); }}>
        <section className="modal detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title">
          <div className="detail-topline"><span className="detail-id">{selectedIdea.id}</span><button className="close-button" onClick={() => setSelectedIdea(null)} aria-label="Close"><Icon name="close" /></button></div>
          <div className="detail-title-row"><span className="idea-category-icon cat-product"><Icon name="lightbulb" size={19} /></span><div><h2 id="detail-title">{selectedIdea.title}</h2><span className="detail-meta">Submitted by {selectedIdea.owner} <i /> {formatDate(selectedIdea.submittedAt)}</span></div></div>
          <span className={`stage-pill pill-${stageIndex(selectedIdea.stage)}`}>{selectedIdea.stage}</span>
          {selectedClusterIdeas.length > 0 && <section className="cluster-card">
            <div className="cluster-card-heading"><Icon name="link" size={15} /><strong>Related idea cluster</strong><span>{selectedClusterIdeas.length + 1} ideas</span></div>
            <div className="cluster-card-list">{selectedClusterIdeas.map((idea) => <button key={idea.id} onClick={() => openIdeaDetail(idea)}><span><strong>{idea.title}</strong><small>{idea.id} · {idea.stage}</small></span><Icon name="arrow" size={14} /></button>)}</div>
          </section>}
            <section className="idea-feedback" aria-label="Community voting">
              <div className="idea-feedback-heading">
                <div><h3>Community feedback</h3><span>{votedIdeaCount} of 10 idea votes used in this browser</span></div>
                <span className="idea-feedback-total">{getVoteCount(selectedIdea, "up") - getVoteCount(selectedIdea, "down")} net</span>
              </div>
              <div className="idea-vote-actions">
                <button type="button" className={`idea-vote-button ${selectedIdeaVote?.direction === "up" ? "vote-up-active" : ""}`} aria-pressed={selectedIdeaVote?.direction === "up"} disabled={voteLimitReached} onClick={() => voteOnIdea(selectedIdea, "up")}><Icon name="up" size={15} />{selectedIdeaVote?.direction === "up" ? "Remove upvote" : "Upvote"}<strong>{getVoteCount(selectedIdea, "up")}</strong></button>
                <button type="button" className={`idea-vote-button ${selectedIdeaVote?.direction === "down" ? "vote-down-active" : ""}`} aria-pressed={selectedIdeaVote?.direction === "down"} disabled={voteLimitReached} onClick={() => voteOnIdea(selectedIdea, "down")}><Icon name="down" size={15} />{selectedIdeaVote?.direction === "down" ? "Remove downvote" : "Downvote"}<strong>{getVoteCount(selectedIdea, "down")}</strong></button>
              </div>
              <p className={`idea-vote-limit ${voteLimitReached ? "vote-limit-reached" : ""}`}>{voteLimitReached ? "You’ve reached the 10-idea limit. Remove a vote from another idea to free a slot." : "Choose one direction per idea. You can change or remove your vote."}</p>
              <p className="idea-local-note">Votes are saved in this browser only; they are not shared with other users.</p>
            </section>
            <section className="idea-comments" aria-labelledby="idea-comments-heading">
              <div className="idea-comments-heading"><h3 id="idea-comments-heading">Comments <span>{selectedIdea.comments?.length ?? 0}</span></h3><span>Join the discussion</span></div>
              <div className="idea-comment-composer">
                <label className="sr-only" htmlFor="idea-comment-input">Write a comment</label>
                <textarea id="idea-comment-input" maxLength={500} placeholder="Share a constructive thought or question..." value={commentDraft} onChange={(event) => setCommentDraft(event.target.value)} />
                <div className="idea-comment-compose-footer"><span>{commentDraft.length}/500 · Local to this browser</span><button type="button" className="button-primary" disabled={!commentDraft.trim()} onClick={() => addIdeaComment(selectedIdea)}><Icon name="message" size={14} /> Post comment</button></div>
              </div>
              <div className="idea-comment-list" aria-live="polite">
                {selectedIdea.comments?.length
                  ? [...selectedIdea.comments].reverse().map((comment) => <article className="idea-comment" key={comment.id}><div className="idea-comment-meta"><strong>{comment.author}</strong><time dateTime={comment.createdAt}>{formatDate(comment.createdAt)}</time></div><p>{comment.text}</p></article>)
                  : <p className="idea-comments-empty">No comments yet. Start the conversation with a constructive suggestion or question.</p>}
              </div>
              <p className="idea-local-note">Comments are saved in this browser only; they are not shared with other users.</p>
            </section>
          <div className="detail-fields">
            <div><span className="detail-label">THE OPPORTUNITY</span><p>{selectedIdea.problem}</p></div>
            <div><span className="detail-label">THE IDEA</span><p>{selectedIdea.solution}</p></div>
            <div><span className="detail-label">EXPECTED IMPACT</span><p>{selectedIdea.impact || "Impact to be explored during the NPI journey."}</p></div>
            <div className="detail-financial-block">
              <span className="detail-label">ANTICIPATED FINANCIALS · GBP</span>
              <div className="detail-financials">
                <span>Proposed Tesco revenue<strong>{selectedIdea.anticipatedRevenue === null ? "Not estimated" : formatCurrency(selectedIdea.anticipatedRevenue)}</strong></span>
                <span>Anticipated cost savings<strong>{selectedIdea.anticipatedSavings === null ? "Not estimated" : formatCurrency(selectedIdea.anticipatedSavings)}</strong></span>
                <span>One-off implementation cost<strong>{selectedIdea.implementationCost === null ? "Not estimated" : formatCurrency(selectedIdea.implementationCost)}</strong></span>
              </div>
            </div>
          </div>
          <IdeaJourney idea={selectedIdea} onToggleCriterion={toggleGateCriterion} onApproveGate={approveGate} />
          <div className="detail-bottom"><span>Last updated {formatDate(selectedIdea.updatedAt)}</span></div>
        </section>
      </div>}
    </div>
  );
}
