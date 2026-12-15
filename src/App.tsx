import { useEffect, useRef } from "react";
import { CustomCursor } from "./components/CustomCursor";
import { Intro } from "./components/Intro";
import { Casual } from "./components/Casual";
import { Hero } from "./components/Hero";
import { Navbar } from "./components/Navbar";
import { About, Capabilities, Contact, Education, Footer } from "./components/Sections";
import { Services } from "./components/Services";
import { Work } from "./components/Work";
import { useReveal } from "./hooks";
import { usePrefs } from "./providers/Preferences";

function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      ref.current!.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <div ref={ref} className="scroll-progress" aria-hidden="true" />;
}

export default function App() {
  const { t } = usePrefs();
  useReveal();

  return (
    <>
      <Intro />
      <a href="#main" className="skip-link">{t.skip}</a>
      <ScrollProgress />
      <Navbar />
      <main id="main">
        <Hero />
        <Work />
        <About />
        <Capabilities />
        <Education />
        <Services />
        <Contact />
      </main>
      <Casual />
      <Footer />
      <CustomCursor />
    </>
  );
}
