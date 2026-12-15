import { wedding } from "../config/wedding";
import { Monogram } from "./Monogram";
import { Leaf } from "./Leaf";

export function Hero({ to }: { to: string }) {
  const main = wedding.events[wedding.events.length - 1];
  return (
    <header className="relative flex min-h-svh flex-col items-center justify-center overflow-hidden px-6 py-16 text-center">
      <Leaf className="absolute -left-6 top-0 h-56 w-28 rotate-[25deg] text-primary opacity-40" />
      <Leaf className="absolute -right-6 bottom-0 h-56 w-28 -rotate-[155deg] text-primary opacity-40" />
      <Monogram size={150} />
      <p className="mt-6 tracking-[.3em] text-sm uppercase text-muted">Trân trọng kính mời</p>
      {to && <p className="mt-2 max-w-xs break-words font-script text-4xl text-ink">{to}</p>}
      <p className="mt-2 max-w-xs text-muted italic">{wedding.invitationLine}</p>
      <h1 className="mt-6 font-script text-6xl leading-[1.1] text-primary">
        {wedding.bride.name}
        <span className="block text-3xl text-sky">&amp;</span>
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
