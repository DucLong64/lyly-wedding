import { wedding, type Family } from "../config/wedding";
import { useReveal } from "../lib/useReveal";
import type { Side } from "../lib/query";

function FamilyCard({ title, f }: { title: string; f: Family }) {
  return (
    <div className="flex-1">
      <h3 className="text-sm font-bold uppercase tracking-[.25em] text-primary">{title}</h3>
      <p className="mt-2">{f.father}</p>
      <p>{f.mother}</p>
      <p className="mt-1 text-sm text-muted">{f.address}</p>
    </div>
  );
}

export function Couple({ side }: { side: Side }) {
  const ref = useReveal<HTMLElement>();
  const { bride, groom, families } = wedding;
  const groomFirst = side === "groom"; // khách nhà trai thấy nhà trai trước
  const people = groomFirst ? [groom, bride] : [bride, groom];
  const cards = groomFirst
    ? [{ t: "Nhà trai", f: families.groom }, { t: "Nhà gái", f: families.bride }]
    : [{ t: "Nhà gái", f: families.bride }, { t: "Nhà trai", f: families.groom }];
  return (
    <section ref={ref} className="reveal bg-mist px-6 py-16 text-center">
      <h2 className="font-script text-4xl text-primary">Cô dâu &amp; Chú rể</h2>
      <div className="mx-auto mt-8 grid max-w-md gap-6">
        {people.map((p) => (
          <div key={p.role}>
            <p className="text-sm uppercase tracking-[.3em] text-muted">{p.role}</p>
            <p className="font-script text-5xl text-primary">{p.name}</p>
          </div>
        ))}
      </div>
      <div className="mx-auto mt-10 flex max-w-md gap-6 border-t border-sky/70 pt-8">
        <FamilyCard title={cards[0].t} f={cards[0].f} />
        <div className="w-px bg-sky/70" />
        <FamilyCard title={cards[1].t} f={cards[1].f} />
      </div>
    </section>
  );
}
