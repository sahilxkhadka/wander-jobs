// Is this a CV at all? People drop invoices, job ads and essays by mistake, and those shouldn't get career advice.
// A CV has sections, dated jobs, a way to reach someone, and lines that start with what they did. It hardly ever says "the", "you" or "she was".
import { lines, past, spans } from "./read"

const flat = (t: string) =>
  t
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
const cap = (n: number, most: number) => Math.min(1, n / most)
const SECTION: Record<string, RegExp> = {
  work: /^(?:(?:work|professional|employment|relevant|industry|industrial|career|job|internship|teaching|research|academic|volunteer|other|key|previous|current)(?: and | & |\/| )?)*(?:experiences?|employment|history|appointments|positions?(?: held)?|internships?)(?: (?:summary|details|history|record))?$|^experiencias? ?(?:laboral|profesional)?$|^experiences? professionnelles?$|^berufserfahrung$|^berufspraxis$|^esperienza professionale$|^experiencia profissional$|^werkervaring$|^कार्य ?अनुभव$|^अनुभव$/,
  study:
    /^(?:education(?:al)?|academics?|studies|schooling)(?: (?:and|&) \w+)?(?: (?:background|details|qualifications?|history|credentials|profile))*$|^(?:academic |professional )?qualifications?$|^educacion$|^formacion(?: academica)?$|^estudios$|^formation$|^ausbildung$|^studium$|^bildungsweg$|^istruzione(?: e formazione)?$|^formacao(?: academica)?$|^opleiding(?:en)?$|^शिक्षा$|^शैक्षिक योग्यता$/,
  skills:
    /^(?:(?:technical|core|key|professional|computer|it|hard|soft|main|relevant|other|programming|language|personal)(?: and | & | )?)*(?:skills?(?: set| summary| & \w+| and \w+)?|competenc(?:y|ies)|technologies|expertise|tools|strengths|tech stack)$|^habilidades$|^aptitudes$|^conocimientos$|^competences$|^kenntnisse$|^fahigkeiten$|^competenze$|^competencias$|^vaardigheden$|^सीप$|^कौशल$/,
  top: /^(?:(?:professional|career|executive|personal|brief)(?: |$))?(?:summary|profile|objectives?|about me)$|^perfil(?: profesional)?$|^profil$|^uber mich$|^profilo$/,
}
const MORE =
  /^(?:(?:selected|personal|key|academic|side|open source) )?(?:languages?|references?|referees|certifications?|certificates|licen[cs]es|awards?|hono(?:u)?rs(?: (?:&|and) awards?)?|achievements|projects?|publications|interests|hobbies(?: (?:&|and) interests)?|volunteering|volunteer work|extracurricular(?: activities)?|leadership|activities|links|contact|personal (?:details|information)|courses|coursework|trainings?|grants|memberships?|idiomas|langues|sprachen|lingue|loisirs|hobbys|proyectos|projets|projekte)$/
const INLINE =
  /(?:^|[\s.:•])(Work Experience|Professional Experience|Education Details|Skill Details|Company Details|Project Details|Technical Skill Set|Skill Set|IT Skills|IT SKILLS|Areas of Expertise|Academic Qualifications?|Personal Details|PERSONAL DETAILS|Achievements|ACHIEVEMENTS?|Declaration|DECLARATION|Employment History|Work History|Experience|EXPERIENCE|WORK EXPERIENCE|Education|EDUCATION|Skills|SKILLS|Technical Skills|TECHNICAL SKILLS|Certifications|CERTIFICATIONS|Professional Summary|PROFESSIONAL SUMMARY|Objective|OBJECTIVE|Languages|Additional Information|Projects|PROJECTS|References|REFERENCES|Awards|Links)(?=[\s:]*[A-Z•\d])/g
const DID =
  /^(?:[-•*] ?)?(?:achieved|administered|advised|analy[sz]ed|answered|assisted|attended|automated|built|capable|collaborated|completed|conducted|configured|contributed|coordinated|created|cut|delivered|deployed|designed|developed|diagnosed|directed|drove|engaged|engineered|ensured|established|excellent|executed|experienced?|expert|expertise|extensive|facilitated|familiar|fixed|gathered|good|grew|guided|handled|hands-on|headed|helped|hired|identified|implemented|improved|increased|installed|integrated|introduced|involved|knowledge|launched|led|maintained|managed|mentored|migrated|monitored|negotiated|optimi[sz]ed|organi[sz]ed|oversaw|participated|performed|planned|prepared|presented|proficient|programmed|proven|provided|ran|received|reduced|repaired|reported|researched|resolved|responsible|reviewed|set up|skilled|sold|solved|streamlined|strong|supervised|supported|taught|tested|trained|translated|troubleshooting|troubleshot|tutored|updated|used|utili[sz]ed|won|worked|working|wrote)\b/i
const DEGREE =
  /\b(?:[Bb]achelor|BACHELOR|[Mm]aster'?s?\b|MASTER|B\.? ?Sc|BSC|M\.? ?Sc|MSC|B\.? ?[Tt]ech|M\.? ?[Tt]ech|B\.E|BE\b|M\.E|B\.A|BA\b|M\.A|MA\b|BS\b|MS\b|BCA|MCA|BBA|MBA|B\.? ?[Cc]om|[Pp][Hh]\.? ?D|[Dd]iploma|DIPLOMA|[Ll]icenciatura|Grado|SLC|SSC|HSC|GPA|CGPA|[Uu]niversity|UNIVERSITY|College)/
const LABEL =
  /\b(programming languages?|languages? known|operating systems?|databases?|project (?:name|title)|roles?(?: & responsibilities)?|duration|client|environment|team size|date of birth|d\.?o\.?b|marital status|father'?s name|nationality|gender|frameworks?|web technolog(?:y|ies)|tools?(?: used)?|authorized to work|willing to relocate|responsibilities)\b(?= ?:| in the us| \w+ any)/g

function clues(text: string) {
  const t = text.slice(0, 60000)
  const low = flat(t)
  const words = low.match(/[\p{L}\p{N}][\p{L}\p{N}'’+#.-]*/gu) ?? []
  const n = Math.max(1, words.length)
  const per = (re: RegExp) => ((low.match(re)?.length ?? 0) / n) * 100
  const rows = t
    .split(/\n+/)
    .map((r) => r.replace(/^[\s•●▪■◦*\-–|#>·\d.)]+|[\s:_\-–|]+$/g, "").trim())
    .filter(Boolean)
  const short = rows
    .filter((r) => r.length < 48)
    .map((r) =>
      flat(r)
        .replace(/[^\p{L}\p{M}&/ ]/gu, " ")
        .replace(/\s+/g, " ")
        .trim(),
    )
  const has = (re: RegExp) => +short.some((r) => re.test(r))
  const L = lines(t)
  const P = past(L)
  const run = n / Math.max(1, rows.length) > 45
  const inl = new Set(
    [...t.matchAll(INLINE)].map((m) =>
      m[1]
        .toLowerCase()
        .replace(/^(?:it|work|professional|technical|academic) | (?:details|history|set)$/g, "")
        .replace(/s$/, ""),
    ),
  )
  const says = (l: RegExp[]) => l.filter((re) => re.test(low)).length
  const parts = t
    .split(run ? /(?<=[.;:])\s+|\s+[•●▪◦\uf0b7*]\s*|\n+/ : /\n+/)
    .map((x) => x.replace(/^[\s•●▪■◦*\-–|·]+/, ""))
    .filter((x) => x.length > 12)
  const did = parts.filter((x) => DID.test(x)).length
  const dated = spans(t)
  const head = t.slice(0, 900)
  const c: Record<string, number> = {
    work: has(SECTION.work),
    study: has(SECTION.study),
    skills: has(SECTION.skills),
    top: has(SECTION.top),
    more: cap(short.filter((r) => MORE.test(r)).length, 3),
    inline: run ? cap(inl.size, 3) : 0,
    dated: cap(dated.all, 3),
    now: +(dated.now > 0),
    titled: cap(P.filter((p) => p.from).length, 2),
    name: +/\b(curriculum vitae|resume|lebenslauf|cv)\b/.test(flat(t.slice(0, 200))),
    mail: +/[\w.+-]+@[\w-]+\.\w/.test(head),
    phone: +/(?:\+?\d[\d\s().-]{7,}\d)/.test(head),
    site: +/linkedin\.com|github\.com|gitlab\.com|behance|dribbble/i.test(head),
    degree: +[...t.matchAll(/(?:19|20)\d\d/g)].some((m) =>
      DEGREE.test(t.slice(Math.max(0, m.index - 90), m.index + 70)),
    ),
    did: cap(did / Math.max(8, parts.length), 0.3),
    label: cap(new Set(low.match(LABEL)).size, 4),
    the: cap(per(/\bthe\b/g), 8),
    was: cap(per(/\b(?:is|are|was|were|has|had|been|be|will|would|said)\b/g), 8),
    you: cap(per(/\b(?:you|your|you'll)\b/g), 2),
    we: cap(per(/\b(?:we|our|us)\b/g), 2),
    he: cap(per(/\b(?:he|she|his|her|him|they|their)\b/g), 2),
    ad: cap(
      says([
        /\b(?:we are|we're|is) (?:looking|seeking|hiring|searching)/,
        /\bideal candidate|successful candidate|the candidate\b/,
        /\bequal (?:opportunity|employment)/,
        /\bbenefits\b/,
        /\babout (?:us|the (?:role|job|company|team))/,
        /\byou (?:will|have|are)\b|you'll/,
        /\bjob (?:description|summary|purpose|title|type)/,
        /\b(?:to )?apply\b/,
        /\brequirements\b|\bqualifications\b/,
        /\bresponsibilities\b/,
        /\bjoin (?:our|us|the)\b/,
        /\b(?:years|yrs)(?: of)?[^.\n]{0,40}experience (?:required|preferred|in|with)|minimum (?:of )?\w+ years/,
        /\bsalary|compensation\b/,
        /\bpreferred\b/,
      ]),
      5,
    ),
    letter: cap(
      says([
        /(?:^|\n)\s*(?:dear|hi|hello|to whom)\b/,
        /\b(?:sincerely|regards|faithfully|best wishes)\b/,
        /\bapply(?:ing)? for\b/,
        /\blook forward\b/,
        /(?:^|\n)\s*(?:subject|re):/,
      ]),
      2,
    ),
    bill: cap(
      says([
        /\binvoice\b/,
        /\bsub-?total\b/,
        /\b(?:total|amount|balance) (?:due|paid|payable)\b/,
        /\bvat\b|\bgst\b|\bsales tax\b/,
        /\bqty\b|\bquantity\b/,
        /\baccount (?:no|number)\b/,
        /\bdue date\b/,
        /\bdebit\b|\bcredit\b/,
      ]),
      3,
    ),
    law: cap(
      says([
        /\bhereby\b|\bherein|\bhereof/,
        /\bthis agreement\b/,
        /\bshall\b/,
        /\bparty\b|\bparties\b/,
        /\bwarrant(?:y|ies)\b/,
        /\bcopyright\b/,
      ]),
      3,
    ),
    paper: cap(
      says([
        /(?:^|\n)\s*abstract\b/,
        /\bet al\b/,
        /\[\d+(?:, ?\d+)*\]/,
        /\bin this paper\b|\bthis study\b/,
        /(?:^|\n)\s*(?:\d\.? )?introduction\b/,
        /\bfigure \d|\btable \d/,
        /\bdoi\b|\barxiv\b/,
      ]),
      3,
    ),
    advice: cap(
      says([
        /\byour (?:cv|resume)\b/,
        /\ba (?:cv|resume) is\b/,
        /\brecruiters?\b/,
        /\binterview (?:questions|tips)\b/,
        /\bhow to\b/,
      ]),
      2,
    ),
    school: cap(
      says([
        /\bsemester\b|\bterm \d/,
        /\b(?:full|pass) marks\b/,
        /\bgrade \d|\bclass \d/,
        /\bexam(?:s|ination)?\b/,
        /\bsyllabus\b|\btext ?books?\b|\bcourse (?:description|objectives|outline)/,
        /\bhomework\b|\blesson\b/,
        /\bcredit hours?\b/,
        /\btranscript\b|\bcertificate of\b|\bcertif(?:y|ies) that\b/,
        /\bchapter \d/,
        /\bthesis\b/,
      ]),
      2,
    ),
    form: cap(
      says([
        /\bsignature\b|\bsigned\b/,
        /\bpayslip\b|\bnet pay\b|\bbasic salary\b/,
        /\bemployee(?: id)?:/,
        /\bbooking\b|\bpassenger\b|\btickets?\b/,
        /\bpolicy\b/,
        /\bpassport n/,
        /\bprice\b|\bper person\b/,
        /\bagenda\b|\bminutes\b|\baction:/,
      ]),
      2,
    ),
    code: cap(
      says([
        /\bimport\b[^\n]*\bfrom\b|\brequire\(/,
        /\bfunction\b[^\n]*[({]/,
        /=>|;\n|\{\n/,
        /\bnpm (?:install|run)\b/,
        /\bconst\b|\breturn\b/,
      ]),
      2,
    ),
    source: +(
      ((t.match(/[{};]\s*\n/g)?.length ?? 0) > 2 &&
        /\b(?:import|function|const|def|class|public|return|var)\b/.test(low)) ||
      /\bnpm (?:install|run)\b/.test(low)
    ),
    long: cap(Math.max(0, Math.log(n / 1500)), 2.5),
  }
  // Bare: a page with next to nothing a CV has. Asks: a job ad wants experience, but has no dates of its own.
  c.bare =
    1 - cap(Math.max(c.work, c.inline) + c.dated + c.titled + c.study + c.skills + c.more + c.did + c.label / 2, 2.5)
  c.asks = c.ad * (1 - Math.max(c.dated, c.titled))
  const other =
    per(/\b(?:de|la|el|los|que|para|und|der|die|ist|le|les|et|di|il|het|een|da|em)\b/g) >
    per(/\b(?:the|and|of|to|in|with|for)\b/g)
  return { c, other }
}

// How much each clue counts. Worked out from 1,800 real CVs and 2,900 other documents. The second group is set by hand,
// because the public CVs had their contact details and headings taken out.
const COUNTS: Record<string, number> = {
  more: 0.98,
  inline: 0.74,
  dated: 1.11,
  now: 2.46,
  titled: 2.11,
  degree: 3.02,
  did: 0.5,
  label: 4.2,
  the: -1.38,
  was: -4.75,
  you: -2.96,
  we: -2.85,
  he: -2.77,
  ad: -0.68,
  asks: -1.7,
  letter: -1.15,
  law: -0.59,
  paper: -3.05,
  advice: -0.34,
  school: -3.2,
  form: -1.3,
  code: -2.94,
  long: -2.61,
  bare: -2.41,
  name: 1.5,
  mail: 0.5,
  phone: 0.3,
  site: 0.5,
  work: 0.5,
  study: 0.3,
  skills: 0.3,
  top: 0.3,
  bill: -1.5,
}
export type Like = "ad" | "letter" | "bill" | "law" | "paper" | "advice" | "school" | "code" | ""
export type Kind = { is: "cv" | "maybe" | "no"; like: Like; sum: number }

export function kindOf(text: string): Kind {
  const { c, other } = clues(text)
  const sum = Object.entries(COUNTS).reduce((a, [k, v]) => a + (c[k] ?? 0) * v, 2.59)
  const dates = c.dated > 0 || c.titled > 0
  // A CV without a single stretch of time is rare, so it has to be convincing in every other way. So does one in a language the word clues don't cover.
  const enough = dates && !other ? 1 : 2
  const like: Like = c.source
    ? "code"
    : c.paper > 0.6
      ? "paper"
      : c.law === 1 || (c.law > 0.6 && c.ad < 0.6)
        ? "law"
        : c.ad >= 0.6 && !c.long
          ? "ad"
          : c.letter === 1
            ? "letter"
            : c.bill > 0.6
              ? "bill"
              : c.advice === 1
                ? "advice"
                : c.school === 1
                  ? "school"
                  : ""
  return {
    is: sum > enough ? "cv" : sum > (dates ? -2 : -1.5) && !(like && !dates && sum < 0) ? "maybe" : "no",
    like,
    sum,
  }
}
