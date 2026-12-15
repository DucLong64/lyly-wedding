import { wedding } from "../config/wedding";
import { Monogram } from "./Monogram";
import { Leaf } from "./Leaf";
import { Flower } from "./Flower";
import { Decor, Petals } from "./Decor";

export function Hero({ to }: { to: string }) {
  const main = wedding.events[wedding.events.length - 1];
  return (
    <header className="relative flex min-h-svh flex-col items-center justify-center isolate overflow-hidden px-6 py-16 text-center">
      <Decor>
        <Leaf className="absolute -left-8 -top-4 h-40 w-[5.5rem] rotate-[25deg] text-primary opacity-40" />
        <Leaf className="absolute -right-8 -top-4 h-40 w-[5.5rem] -rotate-[25deg] -scale-x-100 text-primary opacity-35" delay={2} duration={7} />
        <Leaf className="absolute -bottom-4 -right-8 h-40 w-[5.5rem] -rotate-[155deg] text-primary opacity-40" delay={1} />
        <Leaf className="absolute -left-8 -bottom-4 h-40 w-[5.5rem] rotate-[160deg] -scale-x-100 text-primary opacity-35" delay={3} duration={8} />
        <Flower className="absolute left-20 top-5 size-10 text-primary opacity-40" />
        <Flower className="absolute bottom-10 left-20 size-9 text-primary opacity-35" delay={4} />
      </Decor>
      <Petals />
      <Monogram size={150} />
      <p className="mt-6 tracking-[.3em] text-sm uppercase text-muted">Trân trọng kính mời</p>
      {to && <p className="mt-2 max-w-xs break-words font-script text-4xl text-ink">{to}</p>}
      <p className="mt-2 max-w-xs text-muted italic">{wedding.invitationLine}</p>
      <h1 className="mt-6 font-script text-6xl leading-[1.1] text-primary">
        {wedding.bride.name}
        <span className="block text-3xl text-muted">&amp;</span>
        {wedding.groom.name}
      </h1>
      <div className="mt-8 border-y border-sky/70 py-3">
        <p className="text-2xl font-bold tracking-wide text-ink">
          {main.weekday} · {main.date}
        </p>
        <p className="text-muted italic">(Tức ngày {main.lunar})</p>
      </div>
    </header>
  );
}
