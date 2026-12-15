import { lazy, Suspense, useMemo, useState } from "react";
import { wedding } from "./config/wedding";
import { parseQuery } from "./lib/query";
import { useMusic } from "./lib/useMusic";
import { OpenInvitation } from "./components/OpenInvitation";
import { Hero } from "./components/Hero";
import { Couple } from "./components/Couple";
import { Events } from "./components/Events";
import { Timeline } from "./components/Timeline";
import { QrGift } from "./components/QrGift";
import { MusicButton } from "./components/MusicButton";

// Gallery + lightbox tách chunk riêng, chỉ tải sau khi mở thiệp
const Gallery = lazy(() => import("./components/Gallery"));
const Rsvp = lazy(() => import("./components/Rsvp"));
const Wishes = lazy(() => import("./components/Wishes"));

export default function App() {
  const { side, to } = useMemo(() => parseQuery(window.location.search), []);
  const music = useMusic(wedding.music.src);
  const [opened, setOpened] = useState(false); // đã bấm "Mở thiệp"
  const [gone, setGone] = useState(false); // intro đã mờ xong

  return (
    <>
      {!gone && (
        <OpenInvitation
          onOpen={() => { setOpened(true); music.play(); }} // cú chạm đầu tiên = user gesture
          onDone={() => setGone(true)}
        />
      )}
      <main aria-hidden={!opened}>
        <Hero to={to} />
        <Couple side={side} />
        <Events />
        {opened && (
          <Suspense fallback={null}>
            <Gallery />
          </Suspense>
        )}
        <Timeline />
        {opened && (
          <Suspense fallback={null}>
            <Rsvp side={side} to={to} />
            <Wishes to={to} />
          </Suspense>
        )}
        <QrGift />
        <footer className="on-dark relative isolate overflow-hidden px-6 pb-24 pt-10 text-center font-script text-3xl text-primary">
          {wedding.bride.name} &amp; {wedding.groom.name}
        </footer>
      </main>
      {gone && music.available && <MusicButton playing={music.playing} onToggle={music.toggle} />}
    </>
  );
}
