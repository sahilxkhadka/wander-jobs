// How names inside a job title are written. Every other word in a title is an ordinary word.
const NAMES: Record<string, string> = Object.fromEntries(
  "AI ML MLOps LLM NLP API AWS GCP BI CEO CFO CIO CISO CTO COO CRM CAD DBA DWH ERP ETL GIS GRC HR ICT iOS IoT IT LAN MIS NOC PHP PLC PMO QA RPA SAP ABAP SDE SDET SEO SOC SQL SRE UAT UI UX VBA VFX VP .NET DevOps DevSecOps DataOps Java JavaScript TypeScript Python Android React Angular Vue Node Node.js Oracle Salesforce SharePoint WordPress Drupal Magento Shopify Laravel Django Ruby Rails Golang Rust Scala Kotlin Swift Flutter Hadoop Spark Tableau Linux Unix Windows Microsoft Azure Google Informatica MongoDB PostgreSQL MySQL Selenium Kubernetes C C++ C# R Web3 Solidity Git Excel English French German Spanish Hindi Nepali"
    .split(" ")
    .map((n) => [n.toLowerCase(), n]),
)
const each = (t: string, f: (word: string) => string) =>
  t
    .replace(/([^\s/&,()|’'-]+)([’']s)?/g, (w, b: string, s = "") =>
      NAMES[b.toLowerCase()] ? NAMES[b.toLowerCase()] + s : f(w),
    )
    .replace(/\bgo (?=dev|eng|prog)/i, "Go ")

/** A shouted or all-lowercase title the usual way: "SENIOR QA ENGINEER" is "Senior QA Engineer". */
export const cap = (s: string) => {
  const t = s.trim().replace(/\s+/g, " ")
  return t === t.toUpperCase() || t === t.toLowerCase()
    ? each(t, (w) => w[0].toUpperCase() + w.slice(1).toLowerCase())
    : t
}
/** The same words in the middle of a sentence: "HR Manager" is "HR manager". */
export const inside = (t: string) => each(t, (w) => (/[a-z][A-Z]/.test(w) ? w : w.toLowerCase()))
/** With "a" or "an" in front, going by the sound: a UX designer, an HR manager, an SQL developer. */
export const an = (t: string) =>
  ((/^[aeio]/i.test(t) || /^([FHLMNRSX][A-Z]+\b|MLOps)/.test(t)) && !/^(one|uni|eu|SOC|NOC|LAN)/i.test(t)
    ? "an "
    : "a ") + t
