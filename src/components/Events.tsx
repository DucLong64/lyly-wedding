import { useState } from "react";
import { wedding, type WeddingEvent } from "../config/wedding";
import { Corners } from "./Decor";
import { useReveal } from "../lib/useReveal";

const mapsLink = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const mapsEmbed = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed`;

function EventCard({ e }: { e: WeddingEvent }) {
  const [showMap, setShowMap] = useState(false); // iframe chỉ nạp khi bấm
  const ref = useReveal<HTMLDivElement>();
  return (
    <div ref={ref} className="reveal rounded-2xl border border-sky/60 bg-paper p-6 text-center shadow-sm">
      <h3 className="font-script text-4xl text-primary">{e.title}</h3>
      <p className="mt-3 text-4xl font-bold tracking-wide">{e.time}</p>
      <p className="text-lg">{e.weekday} · {e.date}</p>
      <p className="text-muted italic">(Tức ngày {e.lunar})</p>
      <p className="mt-4 font-bold">{e.venue}</p>
      <p className="text-muted">{e.address}</p>
      {e.note && <p className="text-sm text-muted">({e.note})</p>}
      <div className="mt-5 flex flex-wrap justify-center gap-3">
        <a href={mapsLink(e.mapQuery)} target="_blank" rel="noopener noreferrer"
           className="min-h-11 rounded-full bg-primary px-5 py-2 text-paper active:scale-95">Chỉ đường</a>
        <button onClick={() => setShowMap((v) => !v)} aria-expanded={showMap}
           className="min-h-11 rounded-full border border-primary px-5 py-2 text-primary active:scale-95">
          {showMap ? "Ẩn bản đồ" : "Xem bản đồ"}
        </button>
      </div>
      {showMap && (
        <iframe title={`Bản đồ ${e.title}`} src={mapsEmbed(e.mapQuery)} loading="lazy"
          referrerPolicy="no-referrer-when-downgrade" className="mt-4 h-60 w-full rounded-xl border-0" />
      )}
    </div>
  );
}

export function Events() {
  return (
    <section className="relative isolate overflow-hidden px-6 py-16">
      <Corners flip />
      <h2 className="text-center font-script text-4xl text-primary">Thời gian &amp; Địa điểm</h2>
      <div className="mx-auto mt-8 grid max-w-md gap-6">
        {wedding.events.map((e) => <EventCard key={e.id} e={e} />)}
      </div>
      <p className="mt-12 text-center font-script text-3xl text-primary">{wedding.closingLine}</p>
    </section>
  );
}
