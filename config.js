/* ============================================================
   Gen AI Builder Program: SINGLE SOURCE OF TRUTH
   Change prices, dates and links here. The page reads from this.
   ============================================================ */
window.EMC = {
  programName: "Gen AI Builder Program",

  // Batch
  batchStartISO: "2026-12-17T00:00:00+05:30", // used for the live countdown (set the real class start time)
  batchLabel: "17 December 2026",
  batchShort: "17 December",

  // Fee
  trialPrice: 999,
  fullFee: 42999,
  feeTaxNote: "+ GST",
  trialDays: 2,

  // Program facts (from the curriculum workbook)
  weeks: 8,
  sessions: 32,
  liveHours: 48,
  sessionsPerWeek: 4,
  sessionLength: "1.5 hours",
  hoursPerWeek: 6,
  tools: 26,
  language: "Tamil and English",

  // Brand proof
  proof: {
    subscribers: "1.2M+",
    students: "15,000+",
    projects: "3,000+",
    years: "4"
  },
  founders: ["Agnel John", "Richa Marcia", "Robin Sebastian"],

  // Links: fill these before launch
  // Enquiry form: every "Apply Now" button opens it. Paste the URL that should receive the
  // submissions (Google Apps Script web app, Formspree, Zapier/Make webhook or your CRM).
  // Fields are sent as a normal form POST. Empty → the form still shows "thank you",
  // but nothing is saved, and the Submit button is outlined as TODO.
  leadEndpoint: "",
  phone: "+91 63800 85196",
  email: "enquiry@errormakesclever.com",

  highlightPlaceholders: true // shows a dashed outline on the Submit button while leadEndpoint is empty
};
