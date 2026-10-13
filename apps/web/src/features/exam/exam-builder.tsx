"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Subject } from "@plusmcq/contracts";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Segmented } from "@/components/shared/segmented";
import { usePrefs } from "@/components/providers/prefs-provider";
import { useBi, useCopy } from "@/i18n/use-copy";
import { fill } from "@/i18n/copy";
import { cn } from "@/lib/utils";
import { examCopy } from "./copy";

/** MTS-01, MTS-02, MTS-05: a timed exam from chosen subjects, with optional negative marking. */
export function ExamBuilder({ subjects }: { subjects: Subject[] }) {
  const c = useCopy(examCopy);
  const bi = useBi();
  const { fmt } = usePrefs();
  const router = useRouter();
  const [picked, setPicked] = useState<string[]>([subjects[0]?.id].filter(Boolean) as string[]);
  const [count, setCount] = useState(25);
  const [minutes, setMinutes] = useState(25);
  const [neg, setNeg] = useState<"0" | "0.25" | "0.5">("0");
  const [mix, setMix] = useState<"board" | "hard" | "easy">("board");

  function start() {
    const p = new URLSearchParams({ s: picked.join(","), n: String(count), m: String(minutes), neg });
    if (mix === "hard") p.set("d", "medium,hard");
    if (mix === "easy") p.set("d", "easy,medium");
    router.push(`/exam/custom?${p}`, { transitionTypes: ["nav-forward"] });
  }

  return (
    <div className="space-y-7">
      <fieldset>
        <legend className="mb-2.5 text-[15px] font-semibold">{c.subjects}</legend>
        <div className="flex flex-wrap gap-2">
          {subjects.map((s) => {
            const on = picked.includes(s.id);
            return (
              <button key={s.id} type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== s.id) : [...picked, s.id])} className={cn("pressable h-10 rounded-full px-4 text-[14px] font-medium ring-1", on ? "bg-graphite text-background ring-graphite" : "bg-card ring-border hover:bg-muted")}>
                {bi(s.name)}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <label className="text-[15px] font-semibold">{c.count}</label>
          <span className="num display-tight text-2xl font-semibold">{fmt.num(count)}</span>
        </div>
        <Slider value={[count]} min={10} max={50} step={5} onValueChange={([v]) => { setCount(v); setMinutes(v); }} aria-label={c.count} />
      </div>
      <div>
        <div className="mb-3 flex items-baseline justify-between">
          <label className="text-[15px] font-semibold">{c.time}</label>
          <span className="num display-tight text-2xl font-semibold">{fill(c.minutes, { n: fmt.num(minutes) })}</span>
        </div>
        <Slider value={[minutes]} min={5} max={90} step={5} onValueChange={([v]) => setMinutes(v)} aria-label={c.time} />
      </div>

      <div>
        <p className="mb-2.5 text-[15px] font-semibold">{c.negative}</p>
        <Segmented value={neg} onChange={setNeg} options={[{ value: "0", label: c.negativeNone }, { value: "0.25", label: `−${fmt.num(0.25)}` }, { value: "0.5", label: `−${fmt.num(0.5)}` }]} />
        {neg !== "0" && <p className="mt-2 text-[13px] text-marigold-ink">{fill(c.negativeHint, { n: fmt.num(Number(neg)) })}</p>}
      </div>

      <div>
        <p className="mb-2.5 text-[15px] font-semibold">{c.mix}</p>
        <Segmented value={mix} onChange={setMix} options={[{ value: "board", label: c.mixBoard }, { value: "hard", label: c.mixHard }, { value: "easy", label: c.mixEasy }]} />
      </div>

      <Button size="xl" className="w-full" disabled={!picked.length} onClick={start}>
        {c.startExam}
      </Button>
    </div>
  );
}
