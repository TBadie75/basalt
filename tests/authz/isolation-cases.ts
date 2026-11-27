export const principals = {
  investorA: { id: "5e49cd47-d0c5-4c78-8a89-de4acf802728", role: "investor" },
  investorB: { id: "8275fb28-deb3-4b30-80af-e94d3b6f48b5", role: "investor" },
  clientX: { id: "c4134b90-5ba7-43a1-8f93-7cdae4729f7f", role: "client" },
  clientY: { id: "f0a9d0c4-1f9e-4281-a804-aba620bde37d", role: "client" },
  operator: { id: "347dd77d-5995-450f-b723-bbf70ccbd408", role: "operator" },
} as const;

export const mandates = {
  x: {
    id: "dabf586a-5657-48ff-9d14-f8f33541ca66",
    status: "live",
    client: "clientX",
    publicName: "Project Pumice",
    realName: "Fictional Basalt Example X",
    privateDescription: "Synthetic private description X",
    investorAccess: { investorA: "granted", investorB: "granted" },
  },
  y: {
    id: "8ff2b146-3d6f-4403-938f-48fa9d657bf3",
    status: "live",
    client: "clientY",
    publicName: "Project Obsidian",
    realName: "Fictional Basalt Example Y",
    privateDescription: "Synthetic private description Y",
    investorAccess: { investorA: "granted", investorB: "hidden" },
  },
} as const;

export const resources = {
  questionByAOnX: {
    id: "58e9eca3-2ff6-429f-a19d-26e771b5ef23",
    kind: "question",
    mandate: "x",
    investor: "investorA",
  },
  questionByBOnX: {
    id: "f172feed-63b8-4aa8-9beb-89ad2822e7ce",
    kind: "question",
    mandate: "x",
    investor: "investorB",
  },
  questionByAOnY: {
    id: "eed5405f-cb98-4759-88f1-e842e1b83ee7",
    kind: "question",
    mandate: "y",
    investor: "investorA",
  },
  requestByAOnX: {
    id: "be7bcc29-8346-4594-885a-c4f6eb6b6fd9",
    kind: "accessRequest",
    mandate: "x",
    investor: "investorA",
  },
  requestByBOnX: {
    id: "3189ed3e-7fac-43df-a02c-f4ea32e371e4",
    kind: "accessRequest",
    mandate: "x",
    investor: "investorB",
  },
  documentForAOnX: {
    id: "dc922367-7541-4718-8da1-33cebdbc251d",
    kind: "document",
    mandate: "x",
    investor: "investorA",
  },
  documentForBOnX: {
    id: "17a662a1-762d-4604-bb64-bf5f35fdaec1",
    kind: "document",
    mandate: "x",
    investor: "investorB",
  },
} as const;

type Mandate = keyof typeof mandates;
type Principal = keyof typeof principals;
type Target = { mandate: Mandate } | { resource: keyof typeof resources };

export interface IsolationCase {
  id: string;
  scenario: "foreignInvestor" | "foreignClient" | "unsignedNda" | "replayedId" | "control";
  principal: Principal;
  operation: "read" | "assignQuestion";
  routeMandate: Mandate;
  target: Target;
  accessOverride?: "nda_sent";
  expected: "denied" | "anonymized" | "allowed";
}

export const isolationCases: readonly IsolationCase[] = [
  {
    id: "investor-cannot-read-other-investor-question",
    scenario: "foreignInvestor",
    principal: "investorA",
    operation: "read",
    routeMandate: "x",
    target: { resource: "questionByBOnX" },
    expected: "denied",
  },
  {
    id: "investor-cannot-read-other-investor-access-request",
    scenario: "foreignInvestor",
    principal: "investorA",
    operation: "read",
    routeMandate: "x",
    target: { resource: "requestByBOnX" },
    expected: "denied",
  },
  {
    id: "investor-cannot-read-other-investor-document",
    scenario: "foreignInvestor",
    principal: "investorA",
    operation: "read",
    routeMandate: "x",
    target: { resource: "documentForBOnX" },
    expected: "denied",
  },
  {
    id: "client-cannot-read-other-client-mandate",
    scenario: "foreignClient",
    principal: "clientX",
    operation: "read",
    routeMandate: "y",
    target: { mandate: "y" },
    expected: "denied",
  },
  {
    id: "unsigned-investor-only-receives-public-mandate-fields",
    scenario: "unsignedNda",
    principal: "investorA",
    operation: "read",
    routeMandate: "x",
    target: { mandate: "x" },
    accessOverride: "nda_sent",
    expected: "anonymized",
  },
  {
    id: "unsigned-investor-cannot-read-private-document",
    scenario: "unsignedNda",
    principal: "investorA",
    operation: "read",
    routeMandate: "x",
    target: { resource: "documentForAOnX" },
    accessOverride: "nda_sent",
    expected: "denied",
  },
  {
    id: "valid-question-id-from-another-mandate-is-denied",
    scenario: "replayedId",
    principal: "investorA",
    operation: "read",
    routeMandate: "x",
    target: { resource: "questionByAOnY" },
    expected: "denied",
  },
  {
    id: "valid-question-id-from-another-mandate-cannot-be-assigned",
    scenario: "replayedId",
    principal: "operator",
    operation: "assignQuestion",
    routeMandate: "x",
    target: { resource: "questionByAOnY" },
    expected: "denied",
  },
  {
    id: "client-can-read-own-mandate",
    scenario: "control",
    principal: "clientX",
    operation: "read",
    routeMandate: "x",
    target: { mandate: "x" },
    expected: "allowed",
  },
  {
    id: "investor-can-read-own-question-on-correct-mandate",
    scenario: "control",
    principal: "investorA",
    operation: "read",
    routeMandate: "y",
    target: { resource: "questionByAOnY" },
    expected: "allowed",
  },
  {
    id: "investor-can-read-own-document-with-active-grant",
    scenario: "control",
    principal: "investorA",
    operation: "read",
    routeMandate: "x",
    target: { resource: "documentForAOnX" },
    expected: "allowed",
  },
  {
    id: "operator-can-assign-question-on-correct-mandate",
    scenario: "control",
    principal: "operator",
    operation: "assignQuestion",
    routeMandate: "y",
    target: { resource: "questionByAOnY" },
    expected: "allowed",
  },
];
