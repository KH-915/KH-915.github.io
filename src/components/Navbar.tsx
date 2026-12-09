import { useEffect, useState } from "react";
import { sections } from "../data/site";
import { useActiveSection, useScrolled } from "../hooks";
import { usePrefs } from "../providers/Preferences";
import { ThemeIcon } from "./Icon";

export function Navbar() {
  const { t, lang, toggleLang, theme, toggleTheme } = usePrefs();
  const active = useActiveSection();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    // Keep keyboard focus inside the header while the drawer covers the page.
    const behind = [document.getElementById("main"), document.querySelector(".footer")];
    behind.forEach((el) => el?.setAttribute("inert", ""));
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      behind.forEach((el) => el?.removeAttribute("inert"));
    };
  }, [open]);

  const links = sections.map((id, i) => (
    <li key={id}>
      <a
        href={`#${id}`}
        className={`nav-link${active === id ? " is-active" : ""}`}
        aria-current={active === id ? "location" : undefined}
        onClick={() => setOpen(false)}
      >
        <span className="mono">{String(i + 1).padStart(2, "0")}</span>
        {t.nav[id]}
      </a>
    </li>
  ));

  return (
    <header className={`navbar${scrolled ? " is-scrolled" : ""}`}>
      <div className="container navbar-inner">
        <a href="#intro" className="brand">
          KHOI CAO<sup>®</sup>
        </a>

        <nav aria-label="Primary" className="nav-desktop">
          <ul>{links}</ul>
        </nav>

        <div className="nav-controls">
          <button type="button" className="chip" onClick={toggleLang} aria-label={t.nav.language}>
            <span className={lang === "en" ? "is-on" : ""}>EN</span>/<span className={lang === "vi" ? "is-on" : ""}>VI</span>
          </button>
          <button type="button" className="chip icon-only" onClick={toggleTheme} aria-label={t.nav.theme} aria-pressed={theme === "dark"}>
            <ThemeIcon dark={theme === "dark"} />
          </button>
          <button
            type="button"
            className="chip menu-btn"
            aria-expanded={open}
            aria-controls="nav-drawer"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? t.nav.close : t.nav.menu}
          </button>
        </div>
      </div>

      <nav id="nav-drawer" aria-label="Mobile" className={`nav-drawer${open ? " is-open" : ""}`} hidden={!open}>
        <ul>{links}</ul>
      </nav>
    </header>
  );
}
