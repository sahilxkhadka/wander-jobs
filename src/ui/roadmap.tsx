import { ArrowUpRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { roadmapAt, ROADMAPS } from "../data/roadmaps"
import { Src } from "./kit"

// The way out to roadmap.sh. It has to stay a plain link, because the page can't open windows by itself.
// With `brief` a phone shows a short label, so the button fits beside another one.
// With `tiny` it only says "Roadmap" everywhere, for lists where the job is right beside it.
export function Roadmap({
  id,
  className,
  brief,
  tiny,
}: {
  id: string
  className?: string
  brief?: boolean
  tiny?: boolean
}) {
  const [, name, why] = ROADMAPS[id]
  return (
    <a
      href={roadmapAt(id)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "group inline-flex h-11 items-center gap-1.5 rounded-full px-5 text-[1rem] font-bold whitespace-nowrap transition-colors sm:h-12 sm:px-6",
        brief && "max-sm:gap-1 max-sm:px-4 max-sm:text-[.9375rem]",
        className,
      )}
    >
      {brief && (
        <span aria-hidden className="sm:hidden">
          {why ? "Closest roadmap" : "Roadmap"}
        </span>
      )}
      {tiny && <span aria-hidden>Roadmap</span>}
      <span className={cn(brief && "max-sm:sr-only", tiny && "sr-only")}>{name} roadmap</span>
      <ArrowUpRight
        aria-hidden
        className="size-[1.15em] stroke-[2.75] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
      />
      <span className="sr-only">(opens roadmap.sh in a new tab)</span>
    </a>
  )
}

// Says so when the roadmap isn't for exactly this job. With `brief` it also names the roadmap on a phone.
export function RoadmapNote({ id, className, brief }: { id: string; className?: string; brief?: boolean }) {
  const [, name, why] = ROADMAPS[id]
  return (
    <Src className={cn("text-pretty short:hidden", className)}>
      <span className="sm:hidden">
        {why
          ? `${brief ? name : "This"} is the closest on roadmap.sh.`
          : brief
            ? `${name}, on roadmap.sh.`
            : "On roadmap.sh, free to read."}
      </span>
      <span className="max-sm:hidden">
        {why
          ? `roadmap.sh has no roadmap for this exact job. ${name} is the closest, because ${why}.`
          : "The roadmap is on roadmap.sh and free to read."}
      </span>
    </Src>
  )
}
