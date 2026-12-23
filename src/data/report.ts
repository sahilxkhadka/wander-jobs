// Every number comes from the World Economic Forum's Future of Jobs Report 2027.
// Role figures are measured from Figure 2.2 (p. 24), which prints no values, so allow about one job either way.
import raw from "./places.json"

export type Job = {
  id: string
  one: string
  many: string
  sign: string
  net: number
  add: number
  lose: number
  page: string
  why: string
  tip: string
  also: string
}
const J = (
  id: string,
  one: string,
  many: string,
  sign: string,
  net: number,
  add: number,
  lose: number,
  page: string,
  why: string,
  tip: string,
  also: string,
): Job => ({ id, one, many, sign, net, add, lose, page, why, tip, also })

export const JOBS: Job[] = [
  J(
    "ai",
    "AI specialist",
    "AI specialists",
    "AI|specialist",
    38,
    38,
    0,
    "22, 281 and 299",
    "Every country and industry in the report that lists this job expects more of it. IT firms expect 45 more for every 100, telecoms 59 more.",
    "Don’t stop at training models. Learn to ship them, test them and keep them fed with good data.",
    "artificial intelligence machine learning ml engineer llm deep learning researcher prompt",
  ),
  J(
    "dw",
    "data warehouse specialist",
    "data warehouse specialists",
    "Data|warehousing",
    35,
    39,
    4,
    "22",
    "It’s one of the five fastest-growing jobs in the whole report, in any field.",
    "AI projects get stuck on messy data. Be the person who fixes that, and say so.",
    "etl snowflake warehouse dwh",
  ),
  J(
    "math",
    "statistician",
    "statisticians",
    "Maths and|statistics",
    33,
    42,
    9,
    "22 and 24",
    "Lots of movement here. For every 100 jobs today, 42 new ones open and 9 go away.",
    "This is the skill people most often lack when they try to switch into a growing job. Teach it as well as use it.",
    "math mathematician actuary quant statistics",
  ),
  J(
    "big",
    "big data specialist",
    "big data specialists",
    "Big data",
    31,
    32,
    1,
    "22 and 30",
    "New technology drives most of the growth, with generative AI out in front.",
    "Move towards the pipelines and platforms that feed AI.",
    "hadoop spark platform",
  ),
  J(
    "da",
    "data scientist",
    "data scientists and analysts",
    "Data|scientist",
    25,
    28,
    3,
    "22, 91 and 299",
    "Employers expect AI to make this job far more productive, and they still want more people in it. Telecoms expects 42 more for every 100.",
    "Routine reports will write themselves. Explaining what the numbers mean, and deciding what to do, is the new work employers mention most.",
    "data analyst analytics science python sql",
  ),
  J(
    "de",
    "data engineer",
    "data engineers",
    "Data|engineer",
    23,
    26,
    3,
    "24 and 281",
    "It depends where you are. Malaysia expects 45 more for every 100. Finland expects no growth at all.",
    "Connecting AI to company systems is employers’ second most popular AI plan. That’s your job description.",
    "pipeline etl airflow kafka",
  ),
  J(
    "bi",
    "BI analyst",
    "BI analysts",
    "BI analyst",
    19,
    22,
    3,
    "24, 186 and 200",
    "It changes a lot by country. Norway expects 8 more for every 100, Romania 26 more.",
    "Spend less time building dashboards and more time telling people what to do about them.",
    "business intelligence dashboard tableau power reporting analyst",
  ),
  J(
    "sec",
    "security manager",
    "security managers",
    "Security|manager",
    44,
    44,
    0,
    "22 and 30",
    "It’s the fastest-growing job in the entire report. Generative AI is the biggest reason.",
    "Someone has to write the rules for using AI safely. This job is a natural home for that.",
    "ciso security management risk compliance grc",
  ),
  J(
    "auto",
    "automation specialist",
    "automation specialists",
    "Automation|specialist",
    43,
    43,
    0,
    "22 and 30",
    "It’s the second-fastest growing job in the report, and new technology is behind most of it.",
    "A good move if you’re a developer who likes wiring systems together.",
    "process automation rpa workflow integration",
  ),
  J(
    "iot",
    "IoT specialist",
    "IoT specialists",
    "IoT|specialist",
    35,
    38,
    2,
    "22",
    "It’s the fourth-fastest growing job in the report, and it rises along with AI.",
    "Mix hardware or cloud skills with security.",
    "internet of things embedded hardware firmware electronics",
  ),
  J(
    "info",
    "security analyst",
    "security analysts",
    "Security|analyst",
    34,
    35,
    1,
    "22, 43 and 50",
    "Security is the third fastest-growing skill, and 22 in 100 employers struggle to hire for it.",
    "One of the clearest bets if you’re a developer or an admin who wants a change.",
    "cyber cybersecurity infosec pentest soc hacker",
  ),
  J(
    "rob",
    "robotics engineer",
    "robotics engineers",
    "Robotics|engineer",
    24,
    24,
    0,
    "24 and 91",
    "Almost none of these jobs are expected to go away, and AI should make the people in them much more productive.",
    "Software people can get in through simulation, control and computer vision.",
    "robot mechatronics drone vision",
  ),
  J(
    "net",
    "database and network engineer",
    "database and network engineers",
    "Database and|network",
    19,
    22,
    3,
    "24",
    "Healthy growth, and much faster than for database admins on their own.",
    "Breadth pays here. Add cloud and security to what you know about databases or networks.",
    "cloud architect infrastructure network engineer cisco aws azure",
  ),
  J(
    "ops",
    "DevOps engineer",
    "DevOps engineers",
    "DevOps|engineer",
    18,
    22,
    3,
    "24 and 96",
    "Still growing, but employers expect AI to run a lot of this work by itself.",
    "Move from running the pipelines to setting the limits that AI agents work inside.",
    "sre site reliability platform kubernetes docker cloud release",
  ),
  J(
    "sys",
    "systems engineer",
    "systems engineers",
    "Systems|engineer",
    18,
    19,
    1,
    "24 and 96",
    "Of the computing jobs, this is the one where AI is expected to stay closest to being a helper.",
    "A fairly safe place to go deep.",
    "sysadmin system administrator linux windows",
  ),
  J(
    "ict",
    "IT support technician",
    "IT support technicians",
    "IT support",
    8,
    17,
    10,
    "24",
    "A bit better than the average job, with a lot of coming and going underneath: 17 new, 10 gone.",
    "Use it as a way in to security, networks or automation.",
    "helpdesk help desk service technician operations user support",
  ),
  J(
    "dba",
    "database admin",
    "database admins",
    "Database|admin",
    5,
    13,
    8,
    "24",
    "Just under the average for all jobs, which is 6 more for every 100.",
    "Widen the job. Roles that cover databases and networks together are expected to grow almost four times as fast.",
    "dba oracle postgres mysql administrator",
  ),
  J(
    "fs",
    "full-stack engineer",
    "full-stack engineers",
    "Full-stack|engineer",
    32,
    34,
    1,
    "22 and 73",
    "Four times the growth of ordinary software development, and one of the nearest moves for web developers and testers.",
    "Own whole features, from database to launch, and let AI do the repetitive parts.",
    "full stack fullstack node react django rails",
  ),
  J(
    "dt",
    "digital transformation lead",
    "digital transformation leads",
    "Digital|change lead",
    25,
    25,
    1,
    "24 and 213",
    "Growing nearly everywhere it shows up. Switzerland expects 32 more for every 100.",
    "Good if you’re an engineer who likes working with the business side.",
    "digital transformation consultant change strategy cto cio head",
  ),
  J(
    "fin",
    "fintech engineer",
    "fintech engineers",
    "Fintech|engineer",
    24,
    26,
    3,
    "24 and 73",
    "Growing well, and one of the closest jobs to web development and testing.",
    "Learn how payments, risk and regulation work. That’s what sets you apart.",
    "finance payments banking trading",
  ),
  J(
    "bc",
    "blockchain developer",
    "blockchain developers",
    "Blockchain|developer",
    21,
    24,
    3,
    "24",
    "Fast growth, but the report doesn’t say how many jobs that really is.",
    "Keep your skills portable. Security and distributed systems travel well.",
    "crypto web3 solidity smart contract",
  ),
  J(
    "pm",
    "project manager",
    "project managers",
    "Project|manager",
    14,
    17,
    3,
    "24 and 97",
    "Better than average, and AI is expected to be mostly a helper here.",
    "Learn to plan for teams made of people and AI agents.",
    "scrum master delivery agile program engineering manager team lead",
  ),
  J(
    "prod",
    "product manager",
    "product managers",
    "Product|manager",
    11,
    14,
    3,
    "24 and 93",
    "Better than the average job. Using AI to create new products is one of the new kinds of work employers mention.",
    "Being able to build a prototype yourself with AI is a real advantage.",
    "product owner po founder startup",
  ),
  J(
    "swe",
    "software developer",
    "software developers",
    "Software|developer",
    8,
    18,
    10,
    "24 and 281",
    "About as good as the average job, but a lot changes underneath: 18 new, 10 gone. At IT companies the total doesn’t grow at all.",
    "The job survives, but it changes. Attach yourself to something that’s growing, like data, security, automation or full-stack.",
    "programmer coder engineer backend back end mobile ios android app game java python applications student",
  ),
  J(
    "ux",
    "UX designer",
    "UI and UX designers",
    "UI and UX|designer",
    3,
    17,
    14,
    "24 and 43",
    "Almost as many of these jobs go away as open up. Even so, design skills are expected to be used more.",
    "Research, systems and judgement will hold up better than drawing screens.",
    "ui ux user experience interface interaction product designer figma researcher",
  ),
  J(
    "gd",
    "graphic designer",
    "graphic designers",
    "Graphic|designer",
    -10,
    7,
    17,
    "30 and 77",
    "Generative AI is the main reason it’s shrinking. The close moves into growing jobs drop from two to one by 2032.",
    "Move towards product, brand thinking or directing what AI makes.",
    "graphics visual brand illustrator motion artist",
  ),
  J(
    "qa",
    "software tester",
    "software testers",
    "Software|tester",
    -16,
    6,
    22,
    "22, 77 and 96",
    "This is where AI is expected to work with the least help from people. The close moves into growing jobs drop from six to three by 2032.",
    "Somebody has to check what AI produces, and employers say so. Add automation or full-stack to your testing skills.",
    "qa quality assurance test sdet",
  ),
  J(
    "web",
    "web developer",
    "web developers",
    "Web|developer",
    -22,
    5,
    27,
    "23, 73 and 77",
    "It’s the fourth-fastest shrinking job in the report. The close moves into growing jobs drop from eight to three by 2032.",
    "Full-stack and fintech engineering are the closest growing jobs to yours. Moving looks easier now than it will later.",
    "frontend front end html css javascript wordpress website",
  ),
]
export const AVERAGE = 6 // all jobs, worldwide
export const jobOf = (id: string) => JOBS.find((j) => j.id === id) ?? JOBS.find((j) => j.id === "swe")!
export const RANKED = [...JOBS].sort((a, b) => a.net - b.net)
export const find = (q: string) => {
  const w = q
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
  if (!w.length) return []
  const score = (j: Job) => {
    const own = `${j.one} ${j.many} ${j.sign.replace("|", " ")}`.toLowerCase()
    const more = j.also
    let n = 0
    for (const k of w) {
      if (own.split(/[ -]/).some((x) => x.startsWith(k))) n += 3
      else if (own.includes(k)) n += 2
      else if (more.split(" ").some((x) => x.startsWith(k))) n += 1.5
      else if (k.length > 3 && more.includes(k)) n += 0.5
      else n -= 1.2
    }
    return n
  }
  return JOBS.map((j) => [j, score(j)] as const)
    .filter((x) => x[1] > 0)
    .sort((a, b) => b[1] - a[1])
    .map((x) => x[0])
}

export type Ask = { q: string; n: number; say: string; page: string }
export const ASKS: Ask[] = [
  {
    q: "How many say coding is a must-have skill?",
    n: 13,
    say: "It was 17 last time. Being good with AI is now a must-have for 53.",
    page: "37",
  },
  {
    q: "How many are planning layoffs?",
    n: 17,
    say: "Far more, 59, plan to change what people do all day. Half plan to move people from shrinking jobs into growing ones.",
    page: "82",
  },
  {
    q: "How many expect to need more people who are good with AI?",
    n: 82,
    say: "Nothing else is rising faster. Only 5 expect to need it less.",
    page: "43",
  },
  {
    q: "How many count a degree among the best ways to judge you?",
    n: 23,
    say: "It was 45 back in 2023. Work experience leads with 64, and their own tests come next with 52.",
    page: "89",
  },
  {
    q: "How many say new graduates and under-25s will matter more?",
    n: 49,
    say: "No other group gets named more. Career switchers and people without the usual education come next, with 35.",
    page: "88",
  },
  {
    q: "How many are doing something about AI making people rusty?",
    n: 29,
    say: "Another 53 will just keep an eye on it. So keep your own skills warm.",
    page: "99",
  },
]

export type Skill = { id: string; put: string; name: string; now: number; up: number; rare: number; more?: string }
const K = (id: string, put: string, name: string, now: number, up: number, rare: number, more?: string): Skill => ({
  id,
  put,
  name,
  now,
  up,
  rare,
  more,
})
export const SKILLS: Skill[] = [
  K("ai", "I speak|AI", "Being good with AI", 53, 77, 33, "Coursera says it takes about 7 hours to get started."),
  K(
    "data",
    "AI + data|builder",
    "Building with AI and data",
    52,
    75,
    33,
    "A bigger job: Coursera says about 136 hours to get started.",
  ),
  K("sec", "Locks it|down", "Security and networks", 27, 63, 22),
  K("tech", "Good|with tech", "Being good with technology in general", 33, 58, 16),
  K("agile", "Rolls|with it", "Coping with change", 46, 57, 18),
  K("ideas", "Full of|ideas", "Creative thinking", 42, 55, 23),
  K("solve", "Works|it out", "Solving problems step by step", 45, 53, 21),
  K("learn", "Always|learning", "Curiosity", 39, 50, 15),
  K("lead", "People|follow", "Leading people", 39, 49, 21),
  K("team", "Plays well|with others", "Working together", 39, 44, 8),
  K("risk", "Spots|trouble", "Spotting problems early", 26, 41, 10),
  K("robots", "Builds|robots", "Building machines that run themselves", 11, 39, 13),
  K("design", "Has|taste", "Design", 14, 29, 6),
  K("teach", "Explains|things", "Teaching others", 18, 29, 6),
  K("maths", "Numbers|person", "Maths and statistics", 16, 28, 11),
  K("words", "Writes|clearly", "Writing and speaking", 28, 20, 7),
  K(
    "code",
    "Writes|code",
    "Programming",
    13,
    12,
    11,
    "It depends where you are. Demand rises in Africa and South-eastern Asia and slips in Northern America and Eastern Asia.",
  ),
]

// Out of 100 jobs: AI helps a person, AI does it while a person watches, unclear or barely any AI. Page 96.
export const WORK = { growing: [44, 35, 21], shrinking: [27, 48, 25] }
export const TASKS: [number, string][] = [
  [30, "I read what the AI found and decide what we do about it."],
  [28, "I run a team of AI agents. I brief them, watch them and step in."],
  [19, "I check the AI’s work and catch its mistakes."],
  [19, "I use AI to make things we could never offer before."],
  [17, "I use AI to try out the future before it happens."],
  [17, "I build the AI tools and feed them good data."],
  [15, "I write the rules that keep our AI safe and legal."],
  [13, "I decide which work goes to AI and which stays with people."],
  [3, "I look after the robots."],
]

export type Place = {
  name: string
  page: number
  churn: number
  skills: number
  hiring: number
  ai: number | null
  jobs: [string, number, number][]
}
const P = (x: any[]): Place => ({
  name: x[0],
  page: x[1],
  churn: x[2],
  skills: x[3],
  hiring: x[4],
  ai: x[5],
  jobs: x[6],
})
export const PLACES: Record<string, Place> = Object.fromEntries(
  [...(raw as any).Countries, ...(raw as any).Regions].map((x: any[]) => [x[0], P(x)]),
)
export const WORLD = { churn: 23, skills: 40, hiring: 49, ai: 38 }
