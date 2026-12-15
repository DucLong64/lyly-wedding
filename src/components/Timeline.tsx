import { wedding } from "../config/wedding";
import { Corners } from "./Decor";
import { useReveal } from "../lib/useReveal";

function Item({ i, s }: { i: number; s: (typeof wedding.story)[number] }) {
  const ref = useReveal<HTMLLIElement>();
  return (
    <li ref={ref} className="reveal relative pb-10 pl-8 last:pb-0">
      <span className="absolute -left-[7px] top-2 size-3.5 rounded-full border-2 border-primary bg-paper" />
      <p className="text-sm uppercase tracking-[.25em] text-muted">{s.when}</p>
      <h3 className="font-script text-3xl text-primary">{s.title}</h3>
      <p className="text-ink/90">{s.text}</p>
      <span className="sr-only">Mốc {i + 1}</span>
    </li>
  );
}

export function Timeline() {
  return (
    <section className="relative isolate overflow-hidden bg-mist px-6 py-16">
      <Corners />
      <h2 className="text-center font-script text-4xl text-primary">Chuyện của chúng mình</h2>
      <ol className="mx-auto mt-10 max-w-sm border-l border-sky">
        {wedding.story.map((s, i) => <Item key={s.title} i={i} s={s} />)}
      </ol>
    </section>
  );
}
