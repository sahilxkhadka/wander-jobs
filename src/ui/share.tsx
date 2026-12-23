import { useEffect, useState, type ReactNode } from "react"
import { ArrowUpRight, Star as StarIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"
import { fx } from "../sound"
import { job, useStore } from "../state"
import { an, goTo, stage } from "./kit"
import { draw, line } from "./picture"

const REPO = "https://github.com/sahilxkhadka/wander-jobs"
const button = "h-12 rounded-full px-6 text-[1rem] font-bold"

export const Star = ({ className }: { className?: string }) => (
  <a
    href={REPO}
    target="_blank"
    rel="noopener noreferrer"
    className={cn(
      "group inline-flex h-11 items-center gap-2 rounded-full border-2 border-ink px-5 text-[1rem] font-bold whitespace-nowrap text-ink transition-colors hover:bg-ink hover:text-white",
      className,
    )}
  >
    <StarIcon aria-hidden className="size-[1.15em] stroke-[2.5] group-hover:fill-you group-hover:text-you" />
    Star on GitHub
    <ArrowUpRight aria-hidden className="size-[1.1em] stroke-[2.75]" />
    <span className="sr-only">(opens in a new tab)</span>
  </a>
)

export function Share({ className, children }: { className?: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button className={className} onClick={() => fx.click()}>
          {children}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[92svh] gap-4 overflow-y-auto rounded-[1.75rem] border-0 p-5 pt-12 text-[1rem] leading-snug text-ink sm:max-w-[44rem] sm:grid-cols-[auto_1fr] sm:gap-7 sm:p-7 short:max-w-[40rem] short:gap-5 short:p-5">
        <Picture close={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  )
}

function Picture({ close }: { close: () => void }) {
  const picked = useStore((s) => s.picked)
  const j = job()
  const [file, setFile] = useState<File | null>(null)
  const [url, setUrl] = useState("")
  const [failed, setFailed] = useState(false)
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    let gone = false
    let made = ""
    // The window opens first, because drawing takes a moment on a slow machine.
    const wait = setTimeout(() => {
      draw(j, stage())
        .then((blob) => {
          if (gone) return
          if (!blob) throw new Error("no picture")
          made = URL.createObjectURL(blob)
          setFile(new File([blob], "my-tech-job-in-2032.png", { type: "image/png" }))
          setUrl(made)
        })
        .catch(() => !gone && setFailed(true))
    }, 260)
    return () => {
      gone = true
      clearTimeout(wait)
      if (made) URL.revokeObjectURL(made)
    }
  }, [j])
  const text = `${line(j)} See yours: ${location.origin}`
  const canShare = !!file && !!navigator.canShare?.({ files: [file], text })
  const canCopy = !!file && !!navigator.clipboard && "ClipboardItem" in window
  const share = () =>
    navigator.share({ files: [file!], text }).then(fx.yes, () => {
      /* closed without sharing */
    })
  const copy = () =>
    navigator.clipboard.write([new ClipboardItem({ "image/png": file! })]).then(
      () => {
        fx.yes()
        setCopied(true)
        setTimeout(() => setCopied(false), 1800)
      },
      () => setFailed(true),
    )
  return (
    <>
      <div className="grid aspect-[4/5] w-full place-content-center overflow-hidden rounded-2xl bg-[#2b4bf2] text-center font-bold text-white max-sm:mx-auto max-sm:max-w-[42svh] sm:w-[min(21rem,54svh)]">
        {url ? (
          <img src={url} alt={`I’m ${an(j.one)}. ${line(j)}`} className="animate-in fade-in size-full duration-300" />
        ) : failed ? (
          <p className="px-8">This browser can’t draw the picture. A screenshot works too.</p>
        ) : (
          <p role="status">Everyone hold still…</p>
        )}
      </div>
      <div className="grid content-center gap-3 sm:gap-4 sm:pr-4 short:gap-3">
        <DialogTitle className="text-[1.5rem] leading-none font-extrabold" style={{ fontStretch: "118%" }}>
          Share my result
        </DialogTitle>
        <DialogDescription className="text-[1rem] text-ink">
          It shows your job and the report’s numbers for it, and nothing else about you.
          {!picked && (
            <>
              {" "}
              Not your job?{" "}
              <button
                onClick={() => {
                  close()
                  goTo("job")
                }}
                className="font-semibold underline decoration-2 underline-offset-4"
              >
                Pick yours
              </button>
            </>
          )}
        </DialogDescription>
        <div className="flex flex-wrap gap-2.5">
          {canShare && (
            <Button onClick={share} className={button}>
              Share
            </Button>
          )}
          {url && (
            <Button asChild className={cn(button, canShare && "bg-ink/10 text-ink hover:bg-you")}>
              <a href={url} download="my-tech-job-in-2032.png">
                Save picture
              </a>
            </Button>
          )}
          {canCopy && !canShare && (
            <Button onClick={copy} className={cn(button, "bg-ink/10 text-ink hover:bg-you")}>
              {copied ? "Copied" : "Copy picture"}
            </Button>
          )}
        </div>
        <p className="mt-1 border-t-2 border-ink/10 pt-4">Free and open source. A star helps other people find it.</p>
        <Star className="justify-self-start" />
      </div>
    </>
  )
}
