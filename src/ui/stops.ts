// The way through the page. The main path is short on purpose: what happens to your job, what AI does in it, and where you
// could go. Everything else in the report comes after it, for whoever wants more. The order here is the order on the page.
export type Stop = { id: string; name: string; about?: string }
export const PATH: Stop[] = [
  { id: "start", name: "Start" },
  { id: "job", name: "Your job" },
  { id: "years", name: "To 2032" },
  { id: "tasks", name: "AI at work" },
  { id: "move", name: "Next job" },
  { id: "next", name: "Your plan" },
]
export const EXTRAS: Stop[] = [
  { id: "ask", name: "Ask around", about: "Three people on why your job changes" },
  { id: "agree", name: "Second opinion", about: "Another forecast, and today’s job ads" },
  { id: "line", name: "Line-up", about: "All 28 tech jobs, side by side" },
  { id: "employers", name: "Employers", about: "Guess what 100 of them are planning" },
  { id: "laptop", name: "Your laptop", about: "The skills employers want most" },
  { id: "night", name: "Night shift", about: "How much of the work AI runs by 2032" },
  { id: "world", name: "The world", about: "What changes in your country" },
]
export const STOPS = [...PATH, ...EXTRAS]
