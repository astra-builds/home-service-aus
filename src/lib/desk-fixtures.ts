/**
 * Fictional pipeline data for the public "studio desk" page.
 *
 * That page exists to show a prospect how an enquiry is logged, graded and routed. It used to
 * render `getEnquiries()` — real rows — on a public, unauthenticated URL, which published the
 * name, suburb, project and budget band of anyone who filled in a form, and made the page's
 * own caption ("names and details shown are fictional examples") false the moment a real
 * enquiry arrived.
 *
 * Everything here is invented. Emails are @example.com, which is reserved by RFC 2606 and can
 * never route to a real person. Timestamps are relative so the page always looks current.
 *
 * Phase 2 splits this page into a public sales page (this data) and an authenticated
 * dashboard (real rows).
 */

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000);
const minutesAfter = (base: Date, m: number) => new Date(base.getTime() + m * 60_000);

export type DeskEnquiry = {
  id: number;
  reference: string;
  name: string;
  suburb: string;
  projectType: string;
  scope: string;
  grade: string;
  score: number;
  status: string;
  stage: string;
  estimateLow: number | null;
  estimateHigh: number | null;
  confidence: number | null;
  owner: string;
  nextActionAt: Date | null;
  createdAt: Date;
};

export type DeskEvent = {
  id: number;
  kind: string;
  label: string;
  detail: string;
  actor: string;
  channel: string;
  minutesAfter: number;
  createdAt: Date;
  reference: string | null;
  suburb: string | null;
  projectType: string | null;
};

export type DeskComms = {
  id: number;
  reference: string;
  channel: string;
  subject: string;
  body: string;
  createdAt: Date;
};

const SEED: {
  enq: Omit<DeskEnquiry, "id" | "createdAt" | "nextActionAt"> & { agedHours: number; nextActionInMinutes: number | null };
  events: { kind: string; label: string; detail: string; actor: string; channel: string; minutesAfter: number }[];
}[] = [
  {
    enq: {
      reference: "EN-2841",
      name: "Amelia Vance",
      suburb: "Sandringham",
      projectType: "kitchen",
      scope: "Open plan + island",
      grade: "hot",
      score: 86,
      status: "planning",
      stage: "Cost plan in progress",
      estimateLow: 132000,
      estimateHigh: 168000,
      confidence: 78,
      owner: "Priya Raman",
      agedHours: 3,
      nextActionInMinutes: 180,
    },
    events: [
      { kind: "received", label: "Enquiry received", detail: "Cost planner · Sandringham", actor: "Website", channel: "web", minutesAfter: 0 },
      { kind: "auto", label: "Acknowledged by SMS + email", detail: "Reference EN-2841 issued.", actor: "Studio desk", channel: "sms", minutesAfter: 1 },
      { kind: "human", label: "First human reply", detail: "Jess asked about the wall: load-bearing or partition?", actor: "Jess Navarro", channel: "whatsapp", minutesAfter: 4 },
      { kind: "auto", label: "Qualification scored", detail: "HOT at 86/100, routed to Priya Raman.", actor: "Studio desk", channel: "system", minutesAfter: 19 },
      { kind: "auto", label: "Indicative range issued", detail: "$132k–$168k at 78% confidence.", actor: "Studio desk", channel: "email", minutesAfter: 92 },
    ],
  },
  {
    enq: {
      reference: "EN-2838",
      name: "Dean Iliopoulos",
      suburb: "Brighton",
      projectType: "extension",
      scope: "Kitchen + living + alfresco",
      grade: "hot",
      score: 74,
      status: "issued",
      stage: "Cost plan issued",
      estimateLow: 302000,
      estimateHigh: 352000,
      confidence: 72,
      owner: "Priya Raman",
      agedHours: 31,
      nextActionInMinutes: 720,
    },
    events: [
      { kind: "received", label: "Enquiry received", detail: "Work page · Brighton", actor: "Website", channel: "web", minutesAfter: 0 },
      { kind: "auto", label: "Acknowledged by SMS + email", detail: "Reference EN-2838 issued.", actor: "Studio desk", channel: "sms", minutesAfter: 1 },
      { kind: "human", label: "First human reply", detail: "Jess flagged the sewer easement question straight away.", actor: "Jess Navarro", channel: "whatsapp", minutesAfter: 6 },
      { kind: "auto", label: "Cost plan issued", detail: "Three options, priced with quantities.", actor: "Priya Raman", channel: "email", minutesAfter: 1440 },
    ],
  },
  {
    enq: {
      reference: "EN-2835",
      name: "Fiona Harkin",
      suburb: "Elwood",
      projectType: "bathroom",
      scope: "Main bathroom + ensuite",
      grade: "hot",
      score: 61,
      status: "booked",
      stage: "Site visit booked",
      estimateLow: 91000,
      estimateHigh: 108000,
      confidence: 74,
      owner: "Jess Navarro",
      agedHours: 52,
      nextActionInMinutes: 1440,
    },
    events: [
      { kind: "received", label: "Enquiry received", detail: "Cost planner · Elwood", actor: "Website", channel: "web", minutesAfter: 0 },
      { kind: "auto", label: "Qualification scored", detail: "HOT at 61/100.", actor: "Studio desk", channel: "system", minutesAfter: 3 },
      { kind: "human", label: "Site visit booked", detail: "Thursday 9:30am — held automatically for 24 hours.", actor: "Fiona Harkin", channel: "web", minutesAfter: 188 },
    ],
  },
  {
    enq: {
      reference: "EN-2831",
      name: "Peter Ntalianis",
      suburb: "Kew",
      projectType: "restoration",
      scope: "Whole front wing",
      grade: "warm",
      score: 48,
      status: "qualifying",
      stage: "Qualifying",
      estimateLow: 176000,
      estimateHigh: 214000,
      confidence: 62,
      owner: "Jess Navarro",
      agedHours: 9,
      nextActionInMinutes: 30,
    },
    events: [
      { kind: "received", label: "Enquiry received", detail: "Studio desk chat · Kew", actor: "Website", channel: "web", minutesAfter: 0 },
      { kind: "auto", label: "Qualification scored", detail: "WARM at 48/100 — early idea stage, nurture sequence set.", actor: "Studio desk", channel: "system", minutesAfter: 3 },
      { kind: "human", label: "First human reply", detail: "Jess sent two comparable heritage projects with real costs.", actor: "Jess Navarro", channel: "whatsapp", minutesAfter: 7 },
    ],
  },
  {
    enq: {
      reference: "EN-2829",
      name: "Sarah Whitlock",
      suburb: "Camberwell",
      projectType: "outdoor",
      scope: "Deck + shade structure",
      grade: "warm",
      score: 44,
      status: "new",
      stage: "New enquiry",
      estimateLow: 68000,
      estimateHigh: 96000,
      confidence: 64,
      owner: "Jess Navarro",
      agedHours: 1,
      nextActionInMinutes: 4,
    },
    events: [
      { kind: "received", label: "Enquiry received", detail: "Referral from Harbour Street client", actor: "Website", channel: "web", minutesAfter: 0 },
      { kind: "auto", label: "Acknowledged by SMS + email", detail: "Reference EN-2829 issued.", actor: "Studio desk", channel: "sms", minutesAfter: 1 },
    ],
  },
  {
    enq: {
      reference: "EN-2822",
      name: "Jamil Rahman",
      suburb: "Malvern",
      projectType: "fullhome",
      scope: "Whole house + opening up",
      grade: "hot",
      score: 94,
      status: "contracted",
      stage: "Contracted",
      estimateLow: 448000,
      estimateHigh: 524000,
      confidence: 81,
      owner: "Priya Raman",
      agedHours: 240,
      nextActionInMinutes: null,
    },
    events: [
      { kind: "received", label: "Enquiry received", detail: "Cost planner · Malvern", actor: "Website", channel: "web", minutesAfter: 0 },
      { kind: "auto", label: "Indicative range issued", detail: "$448k–$524k at 81% confidence.", actor: "Studio desk", channel: "email", minutesAfter: 78 },
      { kind: "human", label: "Contract signed", detail: "One schedule of finishes locked before construction.", actor: "Priya Raman", channel: "email", minutesAfter: 5760 },
    ],
  },
];

export function deskEnquiries(limit = 10): DeskEnquiry[] {
  return SEED.slice(0, limit).map((row, i) => {
    const createdAt = hoursAgo(row.enq.agedHours);
    return {
      id: i + 1,
      reference: row.enq.reference,
      name: row.enq.name,
      suburb: row.enq.suburb,
      projectType: row.enq.projectType,
      scope: row.enq.scope,
      grade: row.enq.grade,
      score: row.enq.score,
      status: row.enq.status,
      stage: row.enq.stage,
      estimateLow: row.enq.estimateLow,
      estimateHigh: row.enq.estimateHigh,
      confidence: row.enq.confidence,
      owner: row.enq.owner,
      nextActionAt:
        row.enq.nextActionInMinutes === null
          ? null
          : minutesAfter(new Date(), row.enq.nextActionInMinutes),
      createdAt,
    };
  });
}

export function deskEvents(limit = 9): DeskEvent[] {
  const all: DeskEvent[] = [];
  let id = 1;
  SEED.forEach((row) => {
    const base = hoursAgo(row.enq.agedHours);
    row.events.forEach((ev) => {
      all.push({
        id: id++,
        kind: ev.kind,
        label: ev.label,
        detail: ev.detail,
        actor: ev.actor,
        channel: ev.channel,
        minutesAfter: ev.minutesAfter,
        createdAt: minutesAfter(base, ev.minutesAfter),
        reference: row.enq.reference,
        suburb: row.enq.suburb,
        projectType: row.enq.projectType,
      });
    });
  });
  return all.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, limit);
}

export function deskStats() {
  const rows = SEED.map((r) => ({
    stage: r.enq.stage,
    status: r.enq.status,
    score: r.enq.score,
    grade: r.enq.grade,
  }));
  const avg =
    rows.length > 0 ? Math.round(rows.reduce((n, r) => n + r.score, 0) / rows.length) : 0;
  return { rows, avg };
}

export function deskComms(limit = 5): DeskComms[] {
  return [
    {
      id: 1,
      reference: "EN-2841",
      channel: "whatsapp",
      subject: "Cost plan sent",
      body: "Hi Amelia — Jess here. Your range is $132k–$168k at 78% confidence. Two things would move it: whether the wall is load-bearing, and whether you want the laundry in it.",
      createdAt: hoursAgo(2),
    },
    {
      id: 2,
      reference: "EN-2838",
      channel: "email",
      subject: "Cost plan — three options",
      body: "Three ways to run this: keep the deck and extend north, rebuild the deck with the extension, or phase the alfresco to next year. Quantities and unit rates on every line.",
      createdAt: hoursAgo(7),
    },
    {
      id: 3,
      reference: "EN-2835",
      channel: "sms",
      subject: "Site visit reminder",
      body: "Thursday 9:30am with Dean. Prep pack attached — what to have ready, and a 90-second video on how we measure a failing bathroom.",
      createdAt: hoursAgo(26),
    },
  ].slice(0, limit);
}
