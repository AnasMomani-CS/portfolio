/* =====================================================================
   Anas Almomani · Mobile Developer Portfolio
   React 18 · Tailwind CSS 3 · Framer Motion 11 · Lucide React
   Files and facts: config.js · Words (EN / AR): i18n.js
   ===================================================================== */
import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import {
  motion, AnimatePresence, LayoutGroup, MotionConfig,
  useMotionValue, useMotionTemplate, useSpring, useTransform, animate, useReducedMotion,
} from "framer-motion";
import {
  ArrowRight, ArrowUpRight, Award, Check, ChevronDown, Copy, Download, FileText, GraduationCap, House,
  Languages, Layers, Layers3, Mail, MapPin, Moon, Printer, Search, Smartphone, Sun, X,
} from "lucide-react";
import { ICONS } from "./icons.js";
import { ACCENT, AURORA, CV, CV_FILE_NAME, CV_PDF_URL, CV_PREVIEW_ASSET, PROFILE, PROJECTS, PROJECT_SCREENS, STATUS_BARS } from "./config.js";
import { CONTENT } from "./i18n.js";

/* ─────────────────────────────── motion ─────────────────────────────── */
const SPRING = { type: "spring", stiffness: 280, damping: 24, mass: 0.8 };
const SPRING_OPTS = { stiffness: 280, damping: 24, mass: 0.8 };
const SPRING_3D = { stiffness: 120, damping: 20, mass: 1 };
const EASE = [0.22, 1, 0.36, 1];
const SCREEN_VARIANTS = {
  enter: (d) => ({ x: d * 36, opacity: 0, scale: 0.985 }),
  center: { x: 0, opacity: 1, scale: 1, transition: SPRING },
  exit: (d) => ({ x: d * -36, opacity: 0, scale: 0.985, transition: { duration: 0.2, ease: EASE } }),
};

/* The claude.ai preview runs in a sandboxed frame where printing and downloads are blocked. */
const EMBEDDED = (() => { try { return window.self !== window.top; } catch { return true; } })();
const read = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage may be off */ } };

/* ─────────────────────────────── context ─────────────────────────────── */
const UI = createContext(null);
const useUI = () => useContext(UI);

/* ─────────────────────────────── hooks ─────────────────────────────── */
function useLocalTime() {
  const fmt = () => new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: PROFILE.timeZone }).format(new Date());
  const [t, setT] = useState(fmt);
  useEffect(() => { const id = setInterval(() => setT(fmt()), 15000); return () => clearInterval(id); }, []);
  return t;
}

function useFinePointer() {
  const [fine, setFine] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(hover: hover) and (pointer: fine)");
    const u = () => setFine(m.matches);
    u(); m.addEventListener?.("change", u);
    return () => m.removeEventListener?.("change", u);
  }, []);
  return fine;
}

function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)), { rootMargin: "-45% 0px -50% 0px" });
    ids.map((id) => document.getElementById(id)).filter(Boolean).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids.join(",")]);
  return active;
}

function scrollToId(id) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
}

/* CV download. On a normal host it is a plain <a download> link (works on any
   server and from a file on disk). Inside the claude.ai viewer links can't
   download, so the viewer's own "downloads" capability saves a stored copy. */
const claudeRuntime = () => (typeof window.claude?.use === "function" ? window.claude : null);
function useCvDownload(notify, tRef) {
  const [mode, setMode] = useState(() => (claudeRuntime() ? "save" : "link")); // link | save | off
  const ns = useRef(null);
  const busy = useRef(false);
  useEffect(() => {
    if (!EMBEDDED) return;
    let live = true;
    ns.current = (async () => {
      for (let i = 0; i < 15 && !claudeRuntime(); i++) await new Promise((r) => setTimeout(r, 200));
      const rt = claudeRuntime();
      if (!rt) return null;
      if (live) setMode("save");
      try { return await rt.use("downloads"); } catch { return null; }
    })();
    ns.current.then((d) => { if (live && !d && claudeRuntime()) setMode("off"); });
    return () => { live = false; };
  }, []);
  const save = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      const d = await ns.current;
      if (!d) { setMode("off"); notify(tRef.current.cv.saveOff); return; }
      const r = await fetch(CV_PREVIEW_ASSET);
      if (!r.ok) throw new Error(String(r.status));
      await d.save({ filename: CV_FILE_NAME, data: await r.blob() });
    } catch (e) {
      if (e?.code !== "declined" && e?.code !== "rate_limited") notify(tRef.current.cv.saveFailed);
    } finally { busy.current = false; }
  };
  return { mode, save };
}

/* One pointer loop for every card's border light (vars set on an empty ring, never on the card) */
function useBorderLight() {
  const fine = useFinePointer();
  useEffect(() => {
    if (!fine) return;
    let raf = 0, x = -9999, y = -9999;
    const tick = () => {
      raf = 0;
      const h = window.innerHeight;
      document.querySelectorAll(".glow-ring").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < -320 || r.top > h + 320) return;
        el.style.setProperty("--gx", `${x - r.left}px`);
        el.style.setProperty("--gy", `${y - r.top}px`);
      });
    };
    const req = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const move = (e) => { x = e.clientX; y = e.clientY; req(); };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", req, { passive: true });
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("scroll", req); cancelAnimationFrame(raf); };
  }, [fine]);
}

/* 3D tilt with a moving specular highlight */
function useTilt(max = 6) {
  const ref = useRef(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const rx = useSpring(0, SPRING_3D);
  const ry = useSpring(0, SPRING_3D);
  const gx = useMotionValue(50);
  const gy = useMotionValue(50);
  const glareO = useSpring(0, { stiffness: 200, damping: 30 });
  const glare = useMotionTemplate`radial-gradient(460px circle at ${gx}% ${gy}%, rgb(var(--glare) / 0.14), transparent 55%)`;
  const on = fine && !reduce;
  const handlers = on ? {
    onPointerMove: (e) => {
      const r = ref.current.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      ry.set((px - 0.5) * 2 * max);
      rx.set(-(py - 0.5) * 2 * max);
      gx.set(px * 100); gy.set(py * 100); glareO.set(1);
    },
    onPointerLeave: () => { rx.set(0); ry.set(0); glareO.set(0); },
  } : {};
  return { ref, handlers, style: on ? { rotateX: rx, rotateY: ry, transformPerspective: 1100 } : {}, glare, glareO, on };
}

/* ───────────────────────────── primitives ───────────────────────────── */
function DevIcon({ name, size = 22, className = "" }) {
  const i = ICONS[name];
  if (!i) return null;
  return <img src={i.src} alt={i.label} width={size} height={size} draggable={false} className={`${i.invert ? "icon-invert" : ""} select-none ${className}`} style={{ width: size, height: size }} />;
}

/* Arrows point the reading way in Arabic too */
const Fwd = ({ size = 16, className = "" }) => <ArrowRight size={size} aria-hidden className={`rtl:-scale-x-100 ${className}`} />;
const Out = ({ size = 16, className = "" }) => <ArrowUpRight size={size} aria-hidden className={`rtl:-scale-x-100 ${className}`} />;

function Magnetic({ children, strength = 0.3, className = "" }) {
  const ref = useRef(null);
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const x = useSpring(0, SPRING_OPTS);
  const y = useSpring(0, SPRING_OPTS);
  return (
    <motion.div ref={ref} className={`inline-flex ${className}`} style={{ x, y }}
      onPointerMove={(e) => {
        if (!fine || reduce) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * strength);
        y.set((e.clientY - r.top - r.height / 2) * strength);
      }}
      onPointerLeave={() => { x.set(0); y.set(0); }}>
      {children}
    </motion.div>
  );
}

const BTN = {
  primary: "bg-ink text-canvas hover:bg-ink/90 shadow-[0_10px_30px_-12px_rgb(var(--accent)/0.55)]",
  secondary: "border border-fg/[0.14] bg-fg/[0.04] text-ink hover:border-fg/[0.28] hover:bg-fg/[0.08]",
  ghost: "text-ink hover:bg-fg/[0.06]",
};
const SIZE = { lg: "h-12 px-6 text-[15px]", md: "h-11 px-5 text-[14px]", sm: "h-11 px-4 text-[14px]" };

function Button({ children, variant = "primary", icon: Icon, iconStart, href, onClick, size = "lg", className = "", ...rest }) {
  const Comp = href ? motion.a : motion.button;
  return (
    <Comp href={href} onClick={onClick} type={href ? undefined : "button"} whileHover={{ y: -1 }} whileTap={{ scale: 0.97, y: 0 }} transition={SPRING}
      className={`group inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium tracking-tight transition-colors duration-200 ease-out-expo ${SIZE[size]} ${BTN[variant]} ${className}`} {...rest}>
      {iconStart}
      {children}
      {Icon && <Icon size={16} className="transition-transform duration-200 ease-out-expo ltr:group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5" />}
    </Comp>
  );
}

function SectionHead({ index, label, title, children, right }) {
  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
      <div className="max-w-[680px]">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-label">{index} · {label}</p>
        <h2 className="mt-4 text-balance text-[clamp(34px,4.4vw,58px)] font-semibold leading-[1.04] tracking-[-0.035em] text-ink">{title}</h2>
        {children && <p className="mt-5 max-w-[54ch] text-[16px] leading-relaxed text-muted">{children}</p>}
      </div>
      {right}
    </div>
  );
}

function Counter({ value, pad = 2 }) {
  const [v, setV] = useState(0);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) { setV(value); return; }
    const c = animate(0, value, { duration: 1.1, ease: EASE, onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [value, reduce]);
  return <span className="tabular-nums">{String(v).padStart(pad, "0")}</span>;
}

function Pulse({ reduce, from, to, color, delay = 0, duration = 1.6 }) {
  if (reduce) return null;
  return (
    <motion.circle r="3" fill={color} style={{ filter: `drop-shadow(0 0 4px ${color})` }}
      initial={{ cx: from[0], cy: from[1], opacity: 0 }}
      animate={{ cx: [from[0], to[0]], cy: [from[1], to[1]], opacity: [0, 1, 1, 0] }}
      transition={{ duration, delay, repeat: Infinity, repeatDelay: 1.2, ease: "easeInOut" }} />
  );
}

/* A glass card that tilts toward the cursor, with a light that follows it along the border */
function TiltSurface({ as = "div", max = 6, className = "", style, animate: anim, transition, children, ...rest }) {
  const tilt = useTilt(max);
  const Comp = as === "article" ? motion.article : motion.div;
  return (
    <Comp ref={tilt.ref} {...tilt.handlers} animate={anim} transition={transition}
      style={{ ...tilt.style, ...style }} className={`surface relative ${className}`} {...rest}>
      <span aria-hidden className="glow-ring" />
      {tilt.on && <motion.span aria-hidden className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit]" style={{ background: tilt.glare, opacity: tilt.glareO }} />}
      {children}
    </Comp>
  );
}

/* ─────────────────────────── living background ─────────────────────────── */
const GRID_SVG = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='128' height='128'><g fill='black'>${[1, 33, 65, 97].map((x) => [1, 33, 65, 97].map((y) => `<circle cx='${x}' cy='${y}' r='1.1'/>`).join("")).join("")}</g><path d='M0 .5H128M.5 0V128' stroke='black' stroke-opacity='.4'/></svg>`
)}")`;

function Atmosphere() {
  const { project } = useUI();
  const fine = useFinePointer();
  const spot = useRef(null);
  const hot = useRef(null);
  useEffect(() => {
    if (!fine) return;
    let raf = 0, x = -9999, y = -9999;
    const tick = () => {
      raf = 0;
      if (spot.current) spot.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (hot.current) { hot.current.style.setProperty("--mx", `${x}px`); hot.current.style.setProperty("--my", `${y}px`); }
    };
    const move = (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(tick); };
    window.addEventListener("pointermove", move, { passive: true });
    return () => { window.removeEventListener("pointermove", move); cancelAnimationFrame(raf); };
  }, [fine]);
  const colors = AURORA[project] || AURORA.priceCatch;
  return (
    <div aria-hidden className="atmo">
      {colors.map((c, i) => <span key={i} className={`aurora a${i + 1}`} style={{ backgroundColor: c }} />)}
      <div className="grid-layer" style={{ "--grid": GRID_SVG }} />
      {fine && <div ref={hot} className="grid-layer grid-hot" style={{ "--grid": GRID_SVG }} />}
      {fine && <div ref={spot} className="spotlight" />}
    </div>
  );
}

/* ───────────────────────────── the phone ───────────────────────────── */
function PhoneBand({ children }) {
  return (
    <>
      <div className="titanium absolute inset-0 rounded-[58px] p-[3px] shadow-[0_40px_120px_-30px_rgba(0,0,0,0.75),0_0_0_1px_rgba(0,0,0,0.5)]">
        <div className="h-full w-full rounded-[55px] bg-[#050506] p-[9px] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.06)]">{children}</div>
      </div>
      <span aria-hidden className="titanium absolute -left-[2px] top-[112px] h-[28px] w-[3px] rounded-l-sm" />
      <span aria-hidden className="titanium absolute -left-[2px] top-[164px] h-[50px] w-[3px] rounded-l-sm" />
      <span aria-hidden className="titanium absolute -left-[2px] top-[226px] h-[50px] w-[3px] rounded-l-sm" />
      <span aria-hidden className="titanium absolute -right-[2px] top-[186px] h-[78px] w-[3px] rounded-r-sm" />
      <span aria-hidden className="titanium absolute -right-[2px] top-[372px] h-[44px] w-[3px] rounded-r-sm opacity-80" />
    </>
  );
}
/* Punch-hole camera, centred on the 26px status bar (the apps run on Android) */
const Cutout = ({ className = "", style }) => (
  <div aria-hidden className={`absolute left-1/2 z-40 h-[11px] w-[11px] -translate-x-1/2 rounded-full bg-black shadow-[0_0_0_1.5px_rgba(255,255,255,0.06)] ${className}`} style={style}>
    <span className="absolute left-1/2 top-1/2 h-[4px] w-[4px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1b2333]" />
  </div>
);

function useDeviceTilt(tiltArea, ref, max = 11) {
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const cur = useRef({ x: 0, y: 0 });
  const listeners = useRef([]);
  useEffect(() => {
    if (reduce || !fine) return;
    const area = tiltArea?.current || ref.current;
    if (!area) return;
    const move = (e) => {
      const r = ref.current.getBoundingClientRect();
      cur.current = {
        x: Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width * 1.4))),
        y: Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height * 1.1))),
      };
      listeners.current.forEach((f) => f(cur.current));
    };
    const leave = () => { cur.current = { x: 0, y: 0 }; listeners.current.forEach((f) => f(cur.current)); };
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    return () => { area.removeEventListener("pointermove", move); area.removeEventListener("pointerleave", leave); };
  }, [reduce, fine, tiltArea]);
  return { cur, listeners, max };
}

/* Studio phone: one flat screen */
function Phone({ accent, tiltArea, children, label, cutout = true }) {
  const ref = useRef(null);
  const rx = useSpring(0, SPRING_3D);
  const ry = useSpring(0, SPRING_3D);
  const gx = useMotionValue(30);
  const gy = useMotionValue(12);
  const sgx = useSpring(gx, SPRING_OPTS);
  const sgy = useSpring(gy, SPRING_OPTS);
  const glare = useMotionTemplate`radial-gradient(520px circle at ${sgx}% ${sgy}%, rgba(255,255,255,0.13), rgba(255,255,255,0.03) 32%, transparent 56%)`;
  const tilt = useDeviceTilt(tiltArea, ref);
  useEffect(() => {
    const f = ({ x, y }) => { ry.set(x * 11); rx.set(-y * 8); gx.set(50 + x * 45); gy.set(40 + y * 45); };
    tilt.listeners.current.push(f);
    return () => { tilt.listeners.current = tilt.listeners.current.filter((g) => g !== f); };
  }, []);
  return (
    <div ref={ref} dir="ltr" className="relative" style={{ perspective: 1400 }} aria-label={label} role="group">
      <AnimatePresence initial={false}>
        <motion.div key={accent} aria-hidden initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7, ease: EASE }}
          className="pointer-events-none absolute -inset-x-28 -inset-y-20 rounded-full"
          style={{ background: `radial-gradient(closest-side, ${accent}40, ${accent}14 45%, transparent 72%)`, filter: "blur(18px)" }} />
      </AnimatePresence>
      <motion.div style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" }} className="relative h-[632px] w-[304px]">
        <PhoneBand>
          <div className="relative h-full w-full overflow-hidden rounded-[46px] bg-[#0b0b0d] [transform:translateZ(0)]">
            {children}
            <motion.div aria-hidden initial={false} animate={{ opacity: cutout ? 1 : 0 }} transition={{ duration: 0.2 }}><Cutout className="top-[8px]" /></motion.div>
          </div>
        </PhoneBand>
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 z-50 rounded-[58px] mix-blend-screen" style={{ background: glare }} />
      </motion.div>
    </div>
  );
}

function ScreenSwitch({ id, dir, children }) {
  return (
    <AnimatePresence initial={false} custom={dir}>
      <motion.div key={id} custom={dir} variants={SCREEN_VARIANTS} initial="enter" animate="center" exit="exit" className="absolute inset-0">{children}</motion.div>
    </AnimatePresence>
  );
}

function StatusBar() {
  return (
    <div className="flex h-[26px] shrink-0 items-center justify-between px-[22px] text-[11.5px] font-semibold">
      <span className="tabular-nums">9:41</span>
      <span className="flex items-center gap-[5px]" aria-hidden>
        <svg width="16" height="11" viewBox="0 0 16 11"><g fill="currentColor"><rect x="0" y="7" width="3" height="4" rx=".8" /><rect x="4.3" y="5" width="3" height="6" rx=".8" /><rect x="8.6" y="2.5" width="3" height="8.5" rx=".8" /><rect x="12.9" y="0" width="3" height="11" rx=".8" /></g></svg>
        <svg width="22" height="11" viewBox="0 0 22 11"><rect x=".5" y=".5" width="18" height="10" rx="3" fill="none" stroke="currentColor" opacity=".45" /><rect x="2" y="2" width="15" height="7" rx="1.8" fill="currentColor" /><rect x="19.6" y="3.6" width="1.6" height="3.8" rx=".8" fill="currentColor" opacity=".45" /></svg>
      </span>
    </div>
  );
}

/* Clean status bar painted over a screenshot's own. The tall rounded wrapper
   gives the band the screen's 46px corners. */
function DeviceBar({ bar, style }) {
  if (!bar) return null;
  const [bg, ink] = bar;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[92px] overflow-hidden rounded-t-[46px]" style={style}>
      <div style={{ background: bg, color: ink === "light" ? "#FFFFFF" : "#1F2328" }}><StatusBar /></div>
    </div>
  );
}

function ArchScreen({ accent, path, layers, side }) {
  const reduce = useReducedMotion();
  return (
    <div className="flex h-full flex-col bg-[#0A0A0C] font-mono text-white">
      <StatusBar />
      <div className="px-4 pt-5">
        <p className="text-[9.5px] uppercase tracking-[0.16em] text-white/40">Architecture</p>
        <p className="mt-1 text-[12.5px] text-white/85">{path}</p>
      </div>
      <div className="mt-4 px-4">
        {layers.map((l, i) => (
          <div key={l.tag}>
            <div className="rounded-xl border bg-white/[0.03] px-3 py-2.5" style={{ borderColor: i === 0 ? `${accent}70` : "rgba(255,255,255,.08)", boxShadow: i === 0 ? `0 0 24px -8px ${accent}` : "none" }}>
              <div className="flex items-center justify-between">
                <span className="text-[8.5px] tracking-[0.16em]" style={{ color: accent }}>{l.tag}</span>
                <span className="text-[8.5px] text-white/30">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <p className="mt-1 text-[11.5px] text-white">{l.label}</p>
              {l.note && <p className="mt-0.5 text-[9.5px] text-white/45">{l.note}</p>}
            </div>
            {i < layers.length - 1 && (
              <div className="relative mx-auto h-[18px] w-px bg-white/[0.14]">
                {!reduce && <motion.span className="absolute -left-[2px] top-0 h-[5px] w-[5px] rounded-full" style={{ background: accent, boxShadow: `0 0 8px ${accent}` }}
                  animate={{ y: [-3, 16], opacity: [0, 1, 0] }} transition={{ duration: 1.3, delay: i * 0.35, repeat: Infinity, repeatDelay: 1.1, ease: "easeInOut" }} />}
              </div>
            )}
          </div>
        ))}
        {side && <div className="mt-3 flex flex-wrap gap-1.5">{side.map((s) => <span key={s} className="rounded-md border border-dashed border-white/15 px-2 py-1 text-[9.5px] text-white/60">+ {s}</span>)}</div>}
      </div>
    </div>
  );
}

function StudioScreen({ project, screenKey, label }) {
  const shot = PROJECT_SCREENS[project.id]?.[screenKey];
  if (shot) {
    return (
      <>
        <img src={shot} alt={label} className="h-full w-full object-cover object-top" draggable={false} />
        <DeviceBar bar={STATUS_BARS[project.id]?.[screenKey]} />
      </>
    );
  }
  if (project.id === "priceCatch") {
    return <ArchScreen accent={project.accent} path="price_catch / lib"
      layers={[{ tag: "UI", label: "15 screens", note: "Shopper and seller flows" }, { tag: "STATE", label: "Provider", note: "7 providers: auth, search, catches…" },
        { tag: "SERVICES", label: "Auth · Location · Notifications", note: "Cloudinary for product images" }, { tag: "DATA", label: "Cloud Firestore", note: "Live snapshots for catches and prices" }]}
      side={["Geolocator", "Google Maps links", "Local notifications"]} />;
  }
  return <ArchScreen accent={project.accent} path="flutter app ⇄ .NET Core api"
    layers={[{ tag: "CLIENT", label: "Flutter · 13 screens", note: "Feature folders: data, domain, pages" }, { tag: "WIRE", label: "HTTP + JSON", note: "JWT saved after sign-in" },
      { tag: "API", label: ".NET Core controllers", note: "Products, favorites, promotions" }, { tag: "APPLICATION", label: "Services · DI · AutoMapper", note: "Validation, central error handling" },
      { tag: "DATA", label: "SQL Server · EF Core", note: "7 entities, repository pattern" }]}
    side={["Swagger", "Google Maps", "Cloudinary"]} />;
}

/* ─────────────────────── hero device: inspectable layers ─────────────────────── */
const HERO_FLOW = ["home", "search", "catches"];
const SPOT_POS = {
  home: { search: { x: 84, y: 20, go: "search" }, near: { x: 31, y: 54.4 }, catches: { x: 60.4, y: 92.9, go: "catches" } },
  search: { catch: { x: 89, y: 43.6, go: "catches" }, back: { x: 18.5, y: 92.9, go: "home" } },
  catches: { hit: { x: 88, y: 36.7 }, back: { x: 18.5, y: 92.9, go: "home" } },
};
/* Regions of each real screenshot, in % of the screen: [x, y, w, h] */
const LAYER_MAP = {
  home: {
    cards: [[5.2, 33.7, 72.8, 23.8], [82, 33.7, 18, 23.8], [5.4, 66, 89.2, 11.4], [5.4, 78.9, 89.2, 9.6]],
    chrome: [[0, 0, 100, 26.3], [5, 88.7, 90, 8.6], [78.9, 70, 12.3, 3.4], [78.9, 82.9, 12.3, 3.4], [63.7, 34.9, 11.5, 3]],
  },
  search: {
    cards: [[5.2, 28.9, 89.3, 21.8]],
    chrome: [[0, 0, 100, 26.4], [5, 88.7, 90, 8.6], [32.9, 36.9, 15.8, 2.2], [63.5, 43.7, 26.9, 4.8]],
  },
  catches: {
    cards: [[5.4, 12.8, 89.2, 27.9], [5.4, 42.6, 89.2, 22.2]],
    chrome: [[24, 3.5, 52, 5.5], [5, 88.7, 90, 8.6], [9.7, 34.8, 80.6, 3.9], [78, 27.5, 12.3, 5.7]],
  },
};
const clip = ([x, y, w, h]) => `inset(${y}% ${Math.max(0, 100 - x - w)}% ${Math.max(0, 100 - y - h)}% ${x}% round ${y <= 0 ? "46px 46px 10px 10px" : "10px"})`;
const EXPLODE = { rx: 56, ry: 0, rz: -36 };
const Z = { frame: -90, base: 1, cards: 105, chrome: 210, spots: 214 };

function ScreenSpots({ spots, active, setActive, onGo, accent }) {
  const open = spots.find((s) => s.id === active);
  const below = open ? open.y <= 60 : true;
  return (
    <div className="absolute inset-0">
      {spots.map((s) => (
        <button key={s.id} type="button" aria-label={`${s.title}. ${s.body}`}
          onMouseEnter={() => setActive(s.id)} onMouseLeave={() => setActive(null)}
          onFocus={() => setActive(s.id)} onBlur={() => setActive(null)}
          onClick={() => { setActive(s.id); if (s.go) onGo(s.go); }}
          className="absolute grid h-9 w-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full" style={{ left: `${s.x}%`, top: `${s.y}%` }}>
          <span className="ping-soft absolute h-4 w-4 rounded-full" style={{ background: `${accent}88` }} />
          <span className="relative h-3 w-3 rounded-full border-2 border-white" style={{ background: accent, boxShadow: `0 0 14px ${accent}` }} />
        </button>
      ))}
      <AnimatePresence>
        {open && (
          <motion.div key={open.id} role="tooltip" initial={{ opacity: 0, y: below ? -6 : 6, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.12 } }} transition={SPRING}
            className="pointer-events-none absolute w-[206px] rounded-2xl border border-white/10 bg-[#0b0b0d]/90 p-3 text-start shadow-2xl backdrop-blur-md"
            style={{ left: `clamp(10px, calc(${open.x}% - 103px), calc(100% - 216px))`, ...(below ? { top: `calc(${open.y}% + 22px)` } : { bottom: `calc(${100 - open.y}% + 22px)` }) }}>
            <span className="block font-mono text-[9px] uppercase tracking-[0.16em]" style={{ color: accent }}>{open.tag}</span>
            <span className="mt-1 block text-[12.5px] font-semibold text-white">{open.title}</span>
            <span className="mt-0.5 block text-[11px] leading-snug text-white/65">{open.body}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function LayerTag({ n, text, accent, top, show }) {
  return (
    <motion.span aria-hidden initial={false} animate={{ opacity: show ? 1 : 0 }} transition={{ duration: show ? 0.4 : 0.12, delay: show ? 0.25 : 0 }}
      className="pointer-events-none absolute left-[calc(100%+22px)] flex w-max items-center gap-2 rounded-full border border-white/15 bg-[#0b0f19]/90 py-1.5 pl-1.5 pr-3.5 text-[14px] font-medium text-white shadow-xl"
      style={{ top }}>
      <span className="grid h-6 w-6 place-items-center rounded-full font-mono text-[10px] text-black" style={{ background: accent }}>{n}</span>
      {text}
    </motion.span>
  );
}

function HeroDevice({ screen, dir, exploded, spots, onGo, tiltArea }) {
  const { t } = useUI();
  const ref = useRef(null);
  const accent = ACCENT.orange;
  const [spot, setSpot] = useState(null);
  const [small, setSmall] = useState(false);
  useEffect(() => { const m = window.matchMedia("(max-width: 640px)"); const u = () => setSmall(m.matches); u(); m.addEventListener?.("change", u); return () => m.removeEventListener?.("change", u); }, []);
  const rx = useSpring(0, SPRING_3D);
  const ry = useSpring(0, SPRING_3D);
  const rz = useSpring(0, SPRING_3D);
  const sc = useSpring(1, SPRING_3D);
  const lift = useSpring(0, SPRING_3D);
  const gx = useMotionValue(30);
  const gy = useMotionValue(12);
  const glare = useMotionTemplate`radial-gradient(520px circle at ${gx}% ${gy}%, rgba(255,255,255,0.13), rgba(255,255,255,0.03) 32%, transparent 56%)`;
  const tilt = useDeviceTilt(tiltArea, ref);
  const ex = useRef(exploded);
  const apply = (c) => {
    const b = ex.current ? EXPLODE : { rx: 0, ry: 0, rz: 0 };
    const k = ex.current ? 6 : 11;
    rx.set(b.rx - c.y * k * 0.75); ry.set(b.ry + c.x * k); rz.set(b.rz);
    gx.set(50 + c.x * 45); gy.set(40 + c.y * 45);
  };
  useEffect(() => { tilt.listeners.current.push(apply); return () => { tilt.listeners.current = tilt.listeners.current.filter((g) => g !== apply); }; }, []);
  useEffect(() => {
    ex.current = exploded;
    apply(tilt.cur.current);
    sc.set(exploded ? (small ? 0.6 : 0.74) : 1);
    lift.set(exploded ? (small ? 36 : 56) : 0); // the raised layers lean up, so the stack moves down to stay centred
    setSpot(null);
  }, [exploded, small]);

  const src = PROJECT_SCREENS.priceCatch[screen];
  const map = LAYER_MAP[screen];
  const z = (k) => (exploded ? Z[k] : { frame: 0, base: 1, cards: 1.5, chrome: 2, spots: 3 }[k]);
  const zt = { type: "spring", stiffness: 140, damping: 22, mass: 1 };
  const img = <img src={src} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" draggable={false} />;
  const dim = { filter: exploded ? "grayscale(1) brightness(0.45)" : "none", transition: "filter 500ms" };
  const baseImg = <img src={src} alt="" aria-hidden className="absolute inset-0 h-full w-full object-cover" style={dim} draggable={false} />;
  const bar = STATUS_BARS.priceCatch[screen];

  return (
    <div ref={ref} dir="ltr" className="relative" style={{ perspective: 1600 }} aria-label={`${t.hero.phone}, ${t.hero.screenNames[screen]}`} role="group">
      <div aria-hidden className="pointer-events-none absolute -inset-x-28 -inset-y-20 rounded-full"
        style={{ background: `radial-gradient(closest-side, ${accent}45, ${accent}14 45%, transparent 72%)`, filter: "blur(18px)" }} />
      <motion.div style={{ rotateX: rx, rotateY: ry, rotateZ: rz, scale: sc, y: lift, transformStyle: "preserve-3d" }} className="relative h-[632px] w-[304px]">
        {/* chassis */}
        <motion.div className="absolute inset-0" style={{ transformStyle: "preserve-3d" }} initial={false} animate={{ z: z("frame"), opacity: exploded ? 0.42 : 1 }} transition={zt}>
          <PhoneBand><div className="h-full w-full rounded-[46px] bg-[#0b0b0d]" /></PhoneBand>
          <Cutout className="top-[20px]" style={{ transform: "translateX(-50%) translateZ(2.5px)" }} />
          <div aria-hidden className="absolute bottom-[19px] left-1/2 h-[4px] w-[96px] -translate-x-1/2 rounded-full bg-white/35" style={{ transform: "translateX(-50%) translateZ(2.5px)" }} />
        </motion.div>
        {/* the screen, split into three layers */}
        <div className="absolute left-[12px] top-[12px] h-[608px] w-[280px]" style={{ transformStyle: "preserve-3d" }}>
          <AnimatePresence initial={false} custom={dir}>
            <motion.div key={screen} className="absolute inset-0" style={{ transformStyle: "preserve-3d" }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.18 } }} transition={{ duration: 0.3, ease: EASE }}>
              {/* 1 · base: background and layout grid */}
              <motion.div className="absolute inset-0 overflow-hidden rounded-[46px] bg-[#0b0b0d]" initial={false} animate={{ z: z("base") }} transition={zt}>
                {baseImg}
                <DeviceBar bar={bar} style={dim} />
                <motion.div className="absolute inset-0" initial={false} animate={{ opacity: exploded ? 1 : 0 }} transition={{ duration: 0.3 }}>
                  <div className="absolute inset-0 bg-[#0b0f19]/40" />
                  <div className="absolute inset-y-0 left-4 right-4 grid grid-cols-4 gap-3">{[0, 1, 2, 3].map((i) => <span key={i} style={{ background: `${accent}1f`, borderInline: `1px solid ${accent}55` }} />)}</div>
                  <div className="absolute inset-0 bg-[repeating-linear-gradient(to_bottom,rgba(255,255,255,0.07)_0_1px,transparent_1px_8px)]" />
                </motion.div>
              </motion.div>
              {/* 2 · components: cards and lists */}
              <motion.div className="pointer-events-none absolute inset-0" style={{ transformStyle: "preserve-3d" }} initial={false} animate={{ z: z("cards") }} transition={{ ...zt, delay: exploded ? 0.04 : 0 }}>
                {map.cards.map((r, i) => (
                  <div key={i} className="absolute inset-0" style={{ clipPath: clip(r) }}>{img}</div>
                ))}
                {map.cards.map((r, i) => (
                  <motion.span key={`o${i}`} initial={false} animate={{ opacity: exploded ? 1 : 0 }} className="absolute rounded-[10px] border-[1.5px] border-dashed"
                    style={{ left: `${r[0]}%`, top: `${r[1]}%`, width: `${r[2]}%`, height: `${r[3]}%`, borderColor: "#22D3EE", boxShadow: "0 0 18px -4px rgba(34,211,238,.55)" }} />
                ))}
              </motion.div>
              {/* 3 · navigation: bars and badges */}
              <motion.div className="pointer-events-none absolute inset-0" style={{ transformStyle: "preserve-3d" }} initial={false} animate={{ z: z("chrome") }} transition={{ ...zt, delay: exploded ? 0.08 : 0 }}>
                {map.chrome.map((r, i) => (
                  <div key={i} className="absolute inset-0" style={{ clipPath: clip(r) }}>{img}</div>
                ))}
                <DeviceBar bar={bar} />
                {map.chrome.map((r, i) => (
                  <motion.span key={`o${i}`} initial={false} animate={{ opacity: exploded ? 1 : 0 }} className="absolute rounded-[10px] border-[1.5px] border-dashed"
                    style={{ left: `${r[0]}%`, top: `${r[1]}%`, width: `${r[2]}%`, height: `${r[3]}%`, borderColor: accent, boxShadow: `0 0 18px -4px ${accent}` }} />
                ))}
              </motion.div>
            </motion.div>
          </AnimatePresence>
          {/* layer names, riding on their layers */}
          <motion.div className="pointer-events-none absolute inset-0" initial={false} animate={{ z: z("base") + 0.5 }} transition={zt}><LayerTag n="1" text={t.hero.layers[0]} accent="#94A3B8" top="78%" show={exploded} /></motion.div>
          <motion.div className="pointer-events-none absolute inset-0" initial={false} animate={{ z: z("cards") + 0.5 }} transition={zt}><LayerTag n="2" text={t.hero.layers[1]} accent="#22D3EE" top="46%" show={exploded} /></motion.div>
          <motion.div className="pointer-events-none absolute inset-0" initial={false} animate={{ z: z("chrome") + 0.5 }} transition={zt}><LayerTag n="3" text={t.hero.layers[2]} accent={accent} top="10%" show={exploded} /></motion.div>
          {/* hotspots */}
          <motion.div className="absolute inset-0" initial={false} animate={{ z: z("spots"), opacity: exploded ? 0 : 1 }} transition={{ duration: 0.2 }} style={{ pointerEvents: exploded ? "none" : "auto" }}>
            <ScreenSpots key={screen} spots={spots} active={spot} setActive={setSpot} onGo={onGo} accent={accent} />
          </motion.div>
        </div>
        <motion.div aria-hidden className="pointer-events-none absolute inset-0 rounded-[58px] mix-blend-screen" style={{ background: glare, z: 4 }} initial={false} animate={{ opacity: exploded ? 0 : 1 }} />
      </motion.div>
    </div>
  );
}

/* ─────────────────────────────── header ─────────────────────────────── */
function LangSwitch() {
  const { lang, setLang, t } = useUI();
  return (
    <LayoutGroup id="lang">
      <div role="group" aria-label={t.nav.language} className="flex h-11 items-center rounded-full border border-fg/[0.1] bg-panel/70 p-1 backdrop-blur-xl">
        {[["en", "EN"], ["ar", "عربي"]].map(([k, l]) => {
          const on = lang === k;
          return (
            <button key={k} type="button" lang={k} aria-pressed={on} onClick={(e) => setLang(k, e)}
              className="relative h-9 min-w-[44px] rounded-full px-3 text-[13px] font-semibold transition-colors duration-200" style={{ color: on ? "rgb(var(--canvas))" : "rgb(var(--muted))" }}>
              {on && <motion.span layoutId="lang-knob" transition={SPRING} className="absolute inset-0 rounded-full bg-ink" />}
              <span className="relative">{l}</span>
            </button>
          );
        })}
      </div>
    </LayoutGroup>
  );
}

function DownloadCV({ variant = "ghost", size = "lg", label, className = "" }) {
  const { t, cv } = useUI();
  const text = label ?? t.cvActions.download;
  const cls = `inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium tracking-tight transition-colors duration-200 ease-out-expo ${SIZE[size]} ${BTN[variant]} ${className}`;
  const inner = <><Download size={16} aria-hidden />{text}</>;
  if (cv.mode === "off") return <span title={t.cv.saveOff} aria-disabled="true" role="link" className={`${cls} cursor-not-allowed opacity-50`}>{inner}</span>;
  const press = { whileHover: { y: -1 }, whileTap: { scale: 0.97, y: 0 }, transition: SPRING };
  return cv.mode === "save"
    ? <motion.button type="button" onClick={cv.save} {...press} className={cls}>{inner}</motion.button>
    : <motion.a href={CV_PDF_URL} download={CV_FILE_NAME} {...press} className={cls}>{inner}</motion.a>;
}

function TopBar() {
  const { t, openCV } = useUI();
  return (
    <header className="wrap relative z-20 flex h-20 items-center justify-between gap-3">
      <a href="#top" onClick={(e) => { e.preventDefault(); scrollToId("top"); }} className="flex min-h-[44px] items-center gap-2.5 text-[15px] font-medium tracking-tight text-ink">
        <span className="titanium grid h-8 w-8 place-items-center rounded-[10px] font-mono text-[11px] font-semibold text-[#18181B]" aria-hidden>AA</span>
        <span className="hidden sm:inline">{t.name}</span>
      </a>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <LangSwitch />
        <Button size="sm" variant="secondary" onClick={openCV} iconStart={<FileText size={16} aria-hidden />}>
          <span className="lg:hidden">{t.cvActions.previewShort}</span><span className="hidden lg:inline">{t.cvActions.preview}</span>
        </Button>
        <DownloadCV variant="secondary" size="sm" label={t.cvActions.downloadShort} className="hidden md:inline-flex" />
        {[["github", PROFILE.github.url, t.nav.github], ["linkedin", PROFILE.linkedin.url, t.nav.linkedin]].map(([i, url, l]) => (
          <a key={i} href={url} target="_blank" rel="noreferrer" aria-label={l}
            className="hidden h-11 w-11 place-items-center rounded-full transition-[background-color,transform] duration-200 ease-out-expo hover:-translate-y-px hover:bg-fg/[0.06] xl:grid">
            <DevIcon name={i} size={19} />
          </a>
        ))}
      </div>
    </header>
  );
}

/* ─────────────────────────────── hero ─────────────────────────────── */
function Hero() {
  const { t, openCV } = useUI();
  const area = useRef(null);
  const time = useLocalTime();
  const [screen, setScreen] = useState("home");
  const [dir, setDir] = useState(1);
  const [exploded, setExploded] = useState(false);
  const go = (k) => { setDir(HERO_FLOW.indexOf(k) >= HERO_FLOW.indexOf(screen) ? 1 : -1); setScreen(k); };
  const spots = t.hero.spots[screen].map((s) => ({ ...s, ...SPOT_POS[screen][s.id] }));
  const stagger = { hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.05 } } };
  const rise = { hidden: { opacity: 0, y: 22, filter: "blur(6px)" }, show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { default: SPRING, filter: { duration: 0.35, ease: EASE } } } };

  return (
    <section id="top" ref={area} className="relative overflow-hidden" data-enter>
      <div aria-hidden className="floor-wrap"><div className="floor" /></div>
      <TopBar />
      <div className="wrap relative grid items-center gap-12 pb-24 pt-8 lg:min-h-[calc(100svh-80px)] lg:grid-cols-12 lg:gap-8 lg:pb-24 lg:pt-0">
        <motion.div key={t.dir} variants={stagger} initial="hidden" animate="show" className="lg:col-span-7">
          <motion.div variants={rise}>
            <span className="inline-flex items-center gap-3 rounded-full border border-fg/[0.1] bg-fg/[0.04] py-1.5 pe-4 ps-2 backdrop-blur-xl">
              <span className="relative grid h-5 w-5 place-items-center"><span className="ping-soft absolute h-2.5 w-2.5 rounded-full bg-emerald-400/60" /><span className="relative h-2 w-2 rounded-full bg-emerald-500" /></span>
              <span className="text-[13px] text-ink">{t.hero.status}</span>
              <span className="h-3 w-px bg-fg/15" />
              <span className="font-mono text-[12px] tabular-nums text-muted">{t.hero.city} {time}</span>
            </span>
          </motion.div>
          <motion.h1 variants={rise} className="hero-title mt-9 max-w-[680px] text-balance text-[clamp(42px,5.5vw,78px)] font-semibold leading-[0.98] tracking-[-0.045em] text-ink">
            {t.hero.title}
          </motion.h1>
          <motion.p variants={rise} className="mt-6 max-w-[52ch] text-[17px] leading-relaxed text-muted">{t.hero.body}</motion.p>
          <motion.div variants={rise} className="mt-8 flex flex-wrap items-center gap-3">
            <Magnetic><Button icon={Fwd} onClick={() => scrollToId("apps")}>{t.hero.cta}</Button></Magnetic>
            <Magnetic><Button variant="secondary" onClick={openCV} iconStart={<FileText size={16} aria-hidden />}>{t.cvActions.preview}</Button></Magnetic>
            <DownloadCV variant="ghost" />
          </motion.div>
          <motion.ul variants={rise} className="mt-8 flex flex-wrap gap-2" aria-label={t.hero.factsLabel}>
            {t.hero.facts.map((f) => <li key={f} className="rounded-full border border-fg/[0.1] bg-fg/[0.02] px-3 py-1.5 font-mono text-[11.5px] text-muted">{f}</li>)}
          </motion.ul>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 40, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ ...SPRING, delay: 0.2 }} className="flex flex-col items-center gap-6 lg:col-span-5">
          <HeroDevice screen={screen} dir={dir} exploded={exploded} spots={spots} onGo={go} tiltArea={area} />
          <motion.button type="button" aria-pressed={exploded} onClick={() => setExploded((v) => !v)} whileTap={{ scale: 0.97 }} transition={SPRING}
            className="group relative z-10 inline-flex h-11 items-center gap-2.5 rounded-full border border-fg/[0.14] bg-panel/80 pe-4 ps-1.5 text-[13.5px] font-medium text-ink shadow-[0_10px_30px_-14px_rgb(var(--accent)/0.6)] backdrop-blur-xl transition-colors duration-200 hover:border-fg/[0.28]">
            <span className="grid h-8 w-8 place-items-center rounded-full text-black" style={{ background: ACCENT.orange }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span key={exploded ? "x" : "l"} initial={{ opacity: 0, scale: 0.6, rotate: -45 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} exit={{ opacity: 0, scale: 0.6, rotate: 45 }} transition={SPRING}>
                  {exploded ? <Smartphone size={15} /> : <Layers3 size={15} />}
                </motion.span>
              </AnimatePresence>
            </span>
            {exploded ? t.hero.inspectBack : t.hero.inspect}
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
}

/* ─────────────────────────────── studio ─────────────────────────────── */
function useAccentText(p) {
  const { theme } = useUI();
  return theme === "light" ? p.accentInk : p.accent;
}

function HUD({ project }) {
  const { t, lang } = useUI();
  const copy = t.projects[project.id];
  const accentText = useAccentText(project);
  const h = t.studio.hud;
  const counts = [{ v: project.hud.screens, l: h.screens }, { v: project.hud.integrations.length, l: h.integrations }];
  const link = "group mt-2 flex min-h-[48px] items-center justify-between rounded-xl border border-fg/[0.1] bg-fg/[0.03] px-4 py-3 transition-colors duration-200 ease-out-expo hover:border-fg/[0.22]";
  return (
    <TiltSurface max={3} className="overflow-hidden p-6">
      <div aria-hidden className="absolute inset-x-6 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${project.accent}, transparent)` }} />
      <div className="relative z-[2] flex items-center justify-between gap-3 font-mono text-[10.5px] uppercase tracking-[0.16em]">
        <span className="text-label">{h.title}</span>
        <span className="text-end" style={{ color: accentText }}>{copy.origin}</span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={project.id + lang} className="relative z-[2]" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8, transition: { duration: 0.15 } }} transition={SPRING}>
          <div className="mt-5 flex items-center gap-3">
            {project.icon && <img src={project.icon} alt="" width="44" height="44" className="h-11 w-11 rounded-[12px] border border-fg/10" />}
            <h3 className="text-[26px] font-semibold tracking-[-0.03em] text-ink">{copy.name}</h3>
          </div>
          <p className="mt-2 text-[14.5px] leading-relaxed text-muted">{copy.line}</p>
          <div className="mt-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-fg/[0.08] bg-fg/[0.08]">
            {counts.map((c) => (
              <div key={c.l} className="bg-panel px-3.5 py-3.5">
                <p className="text-[30px] font-semibold leading-none tracking-tight text-ink"><Counter key={project.id + c.l} value={c.v} /></p>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.12em] text-label">{c.l}</p>
              </div>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5" aria-label={h.integrations}>
            {project.hud.integrations.map((s) => <span key={s} dir="ltr" className="rounded-md border border-fg/[0.1] bg-fg/[0.03] px-2 py-1 font-mono text-[11px] text-ink-2">{s}</span>)}
          </div>
          <dl className="mt-6 space-y-4 text-[13.5px]">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-label">{h.architecture}</dt>
              <dd dir="ltr" className="mt-1.5 text-start font-mono text-[13px] text-ink rtl:text-end">{project.hud.pattern}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-label">{h.optimizations}</dt>
              <dd className="mt-1.5"><ul className="space-y-1.5">{copy.optimizations.map((o) => <li key={o} className="flex gap-2 text-ink-2"><Check size={14} className="mt-1 shrink-0" style={{ color: accentText }} />{o}</li>)}</ul></dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.14em] text-label">{h.scope}</dt>
              <dd className="mt-1.5 text-ink-2">{copy.scope}</dd>
            </div>
          </dl>
          <div className="mt-5">
            {project.caseStudy && <a href={project.caseStudy} target="_blank" rel="noreferrer" className={link}><span className="text-[14px] font-medium text-ink">{h.caseStudy}</span><Out size={17} className="text-label" /></a>}
            {project.repo && <a href={project.repo} target="_blank" rel="noreferrer" className={link}><span className="flex items-center gap-2.5 text-[14px] font-medium text-ink"><DevIcon name="github" size={18} />{h.code}</span><Out size={17} className="text-label" /></a>}
          </div>
        </motion.div>
      </AnimatePresence>
    </TiltSurface>
  );
}

function Studio() {
  const { t, setProject } = useUI();
  const area = useRef(null);
  const tabsRef = useRef(null);
  const [pid, setPid] = useState(PROJECTS[0].id);
  const project = PROJECTS.find((p) => p.id === pid);
  const [idx, setIdx] = useState(0); // every project opens on its first screen
  const [dir, setDir] = useState(1);
  const copy = t.projects[pid];
  const key = project.screens[idx];
  const go = (i) => { setDir(i >= idx ? 1 : -1); setIdx(i); };
  const pick = (id) => { if (id === pid) return; setDir(1); setPid(id); setIdx(0); };
  useEffect(() => { setProject(pid); }, [pid]);
  useEffect(() => {
    const row = tabsRef.current;
    const tab = row?.querySelectorAll('[role="tab"]')[idx];
    if (!row || !tab || row.scrollWidth <= row.clientWidth) return;
    const rtl = getComputedStyle(row).direction === "rtl";
    const left = rtl ? Math.min(0, tab.offsetLeft + tab.offsetWidth + 20 - row.clientWidth) : Math.max(0, tab.offsetLeft - 20);
    row.scrollTo({ left, behavior: "smooth" });
  }, [idx, pid, t.dir]);

  const pills = (
    <LayoutGroup id="projects">
      <div role="tablist" aria-label={t.studio.projectsLabel} className="no-scrollbar scroll-fade -mx-5 flex overflow-x-auto px-5 lg:mx-0 lg:px-0">
        <div className="flex gap-1 rounded-full border border-fg/[0.1] bg-panel/70 p-1 backdrop-blur-xl">
          {PROJECTS.map((p) => {
            const on = p.id === pid;
            return (
              <button key={p.id} role="tab" aria-selected={on} type="button" onClick={() => pick(p.id)}
                className="relative flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-[14px] font-medium transition-colors duration-200 ease-out-expo"
                style={{ color: on ? "rgb(var(--canvas))" : "rgb(var(--muted))" }}>
                {on && <motion.span layoutId="project-pill" transition={SPRING} className="absolute inset-0 rounded-full bg-ink" />}
                <span className="relative h-2 w-2 rounded-full" style={{ background: p.accent }} />
                <span className="relative whitespace-nowrap">{t.projects[p.id].name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </LayoutGroup>
  );

  return (
    <section id="apps" className="wrap scroll-mt-6 py-20 lg:py-24">
      <SectionHead index="02" label={t.studio.label} title={t.studio.title} right={pills}>{t.studio.intro}</SectionHead>
      <div ref={area} className="mt-14 grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
        <LayoutGroup id="screens">
          <div ref={tabsRef} role="tablist" aria-label={`${copy.name} ${t.studio.screensLabel}`} className="no-scrollbar scroll-fade relative -mx-5 flex gap-2 overflow-x-auto px-5 lg:col-span-3 lg:mx-0 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-0">
            {project.screens.map((s, i) => {
              const on = i === idx;
              const [name, note] = copy.screens[s];
              return (
                <button key={s} role="tab" aria-selected={on} type="button" onClick={() => go(i)}
                  className={`group relative shrink-0 rounded-2xl px-4 py-3 text-start transition-colors duration-200 ease-out-expo ${on ? "lg:py-4" : "hover:bg-fg/[0.04]"}`}>
                  {on && <motion.span layoutId="screen-tab" transition={SPRING} className="absolute inset-0 rounded-2xl border border-fg/[0.14] bg-fg/[0.06]" />}
                  <span className="relative flex items-center gap-3">
                    <span className="font-mono text-[11px] tabular-nums" style={{ color: on ? project.accent : "rgb(var(--label))" }}>{String(i + 1).padStart(2, "0")}</span>
                    <span className={`whitespace-nowrap text-[15px] font-medium tracking-tight ${on ? "text-ink" : "text-muted group-hover:text-ink"}`}>{name}</span>
                  </span>
                  {on && <span className="relative mt-1.5 hidden ps-[34px] text-[13px] leading-snug text-muted lg:block">{note}</span>}
                </button>
              );
            })}
          </div>
        </LayoutGroup>
        <div className="flex justify-center lg:col-span-5">
          <Phone accent={project.accent} tiltArea={area} label={`${copy.name}, ${copy.screens[key][0]}`}
            cutout={!PROJECT_SCREENS[pid]?.[key] || !!STATUS_BARS[pid]?.[key]}>
            <ScreenSwitch id={`${pid}-${idx}`} dir={dir}><StudioScreen project={project} screenKey={key} label={`${copy.name}, ${copy.screens[key][0]}`} /></ScreenSwitch>
          </Phone>
        </div>
        <div className="lg:col-span-4"><HUD project={project} /></div>
      </div>
    </section>
  );
}

/* ─────────────────────────── technical arsenal ─────────────────────────── */
const FILTER_IDS = ["all", "mobile", "data", "backend", "languages", "tools", "practices"];

function BentoCard({ cat, filter, className = "", children }) {
  const dim = filter !== "all" && filter !== cat;
  return (
    <TiltSurface as="article" max={5} animate={{ opacity: dim ? 0.28 : 1, scale: dim ? 0.985 : 1 }} transition={SPRING}
      className={`flex flex-col overflow-hidden p-6 md:p-7 ${className}`} aria-hidden={dim || undefined}>
      <div className="relative z-[2] flex h-full flex-col">{children}</div>
    </TiltSurface>
  );
}

function CardHead({ label, title }) {
  return (
    <div>
      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-label">{label}</p>
      <h3 className="mt-3 text-[22px] font-semibold tracking-[-0.025em] text-ink">{title}</h3>
    </div>
  );
}

function IconChip({ name }) {
  return (
    <span dir="ltr" className="inline-flex items-center gap-2 rounded-xl border border-fg/[0.08] bg-fg/[0.03] py-1.5 pl-1.5 pr-3 text-[13px] text-ink-2 transition-colors duration-200 ease-out-expo hover:border-fg/[0.18]">
      <span className="grid h-7 w-7 place-items-center rounded-lg bg-fg/[0.06]"><DevIcon name={name} size={17} /></span>
      {ICONS[name]?.label}
    </span>
  );
}

const CODE_URL = "https://github.com/AnasMomani-CS/Price-Catch-Application/blob/main/lib/providers/catches_provider.dart";

function DartCode() {
  const K = ({ children }) => <span className="text-[#7DD3FC]">{children}</span>;
  const T = ({ children }) => <span className="text-[#34D399]">{children}</span>;
  const F = ({ children }) => <span className="text-[#FCD34D]">{children}</span>;
  const Q = ({ children }) => <span className="text-[#FDBA74]">{children}</span>;
  return (
    <div dir="ltr" className="force-dark mt-6 hidden overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0A0E17] md:block">
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-4 py-2.5">
        <span className="flex min-w-0 items-center gap-2"><DevIcon name="dart" size={13} /><span className="truncate font-mono text-[11.5px] text-slate-400">price_catch / lib/providers/catches_provider.dart</span></span>
        <a href={CODE_URL} target="_blank" rel="noreferrer" className="link-draw flex shrink-0 items-center gap-1 text-[12px] text-slate-300">GitHub<ArrowUpRight size={12} /></a>
      </div>
      <pre className="overflow-x-auto px-4 py-4 text-left font-mono text-[12.5px] leading-[1.7] text-slate-300"><code>
_catchesSubscription = _db{"\n"}
{"    "}.<F>collection</F>(<Q>'users'</Q>).<F>doc</F>(userId).<F>collection</F>(<Q>'catches'</Q>){"\n"}
{"    "}.<F>orderBy</F>(<Q>'createdAt'</Q>, descending: <K>true</K>){"\n"}
{"    "}.<F>snapshots</F>(){"\n"}
{"    "}.<F>listen</F>((snapshot) {"{"}{"\n"}
{"  "}_catches = snapshot.docs{"\n"}
{"      "}.<F>map</F>((doc) =&gt; <T>CatchItem</T>.<F>fromMap</F>(doc.<F>data</F>(), doc.id)){"\n"}
{"      "}.<F>toList</F>();{"\n\n"}
{"  "}<K>for</K> (<K>var</K> item <K>in</K> _catches) {"{"}{"\n"}
{"    "}<K>if</K> (item.isAlertActive &amp;&amp; item.currentPrice &lt;= item.targetPrice) {"{"}{"\n"}
{"      "}<T>NotificationService</T>.<F>showPriceAlert</F>(item.name, item.currentPrice);{"\n"}
{"    "}{"}"}{"\n"}
{"  "}{"}"}{"\n"}
{"  "}_isLoading = <K>false</K>;{"\n"}
{"  "}<F>notifyListeners</F>();{"\n"}
{"}"});
      </code></pre>
    </div>
  );
}

function HubDiagram({ label }) {
  const reduce = useReducedMotion();
  const accent = "#22D3EE";
  const c = [160, 78];
  const nodes = [{ p: [52, 30], l: "Firebase Auth" }, { p: [52, 126], l: "Firestore" }, { p: [268, 30], l: "SQLite" }, { p: [268, 126], l: "REST · JSON" }];
  return (
    <svg viewBox="0 0 320 156" className="mt-5 w-full" role="img" aria-label={label} direction="ltr">
      {nodes.map((n) => <line key={n.l} x1={n.p[0]} y1={n.p[1]} x2={c[0]} y2={c[1]} style={{ stroke: "rgb(var(--fg) / 0.16)" }} strokeWidth="1" />)}
      {nodes.map((n, i) => <Pulse key={n.l} reduce={reduce} from={n.p} to={c} color={accent} delay={i * 0.55} />)}
      {nodes.map((n) => (
        <g key={n.l}>
          <rect x={n.p[0] - 46} y={n.p[1] - 13} width="92" height="26" rx="8" style={{ fill: "rgb(var(--panel))", stroke: "rgb(var(--fg) / 0.12)" }} />
          <text x={n.p[0]} y={n.p[1] + 4} textAnchor="middle" fontSize="10.5" style={{ fill: "rgb(var(--ink-2))" }} fontFamily="JetBrains Mono, monospace">{n.l}</text>
        </g>
      ))}
      <rect x={c[0] - 42} y={c[1] - 16} width="84" height="32" rx="10" style={{ fill: "rgb(var(--panel))" }} stroke={accent} strokeOpacity=".6" />
      <text x={c[0]} y={c[1] + 4} textAnchor="middle" fontSize="11.5" style={{ fill: "rgb(var(--ink))" }} fontFamily="JetBrains Mono, monospace">Provider</text>
    </svg>
  );
}

function Arsenal() {
  const { t } = useUI();
  const s = t.stack;
  const [filter, setFilter] = useState("all");
  return (
    <section id="stack" className="wrap scroll-mt-6 py-20 lg:py-24">
      <SectionHead index="03" label={s.label} title={s.title}>{s.intro}</SectionHead>
      <LayoutGroup id="filters">
        <div role="group" aria-label={s.filterLabel} className="no-scrollbar scroll-fade -mx-5 mt-10 flex overflow-x-auto px-5 md:mx-0 md:px-0">
          <div className="flex gap-1 rounded-full border border-fg/[0.1] bg-panel/70 p-1 backdrop-blur-xl">
            {FILTER_IDS.map((id) => {
              const on = id === filter;
              return (
                <button key={id} type="button" aria-pressed={on} onClick={() => setFilter(id)}
                  className="relative h-10 shrink-0 rounded-full px-4 text-[13.5px] font-medium transition-colors duration-200 ease-out-expo" style={{ color: on ? "rgb(var(--canvas))" : "rgb(var(--muted))" }}>
                  {on && <motion.span layoutId="filter-pill" transition={SPRING} className="absolute inset-0 rounded-full bg-ink" />}
                  <span className="relative whitespace-nowrap">{s.filters[id]}</span>
                </button>
              );
            })}
          </div>
        </div>
      </LayoutGroup>
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12">
        <BentoCard cat="mobile" filter={filter} className="md:col-span-6 lg:col-span-7 lg:row-span-2">
          <CardHead label={s.filters.mobile} title={s.mobile.title} />
          <p className="mt-3 max-w-[50ch] text-[14.5px] leading-relaxed text-muted">{s.mobile.body}</p>
          <div className="mt-5 flex flex-wrap gap-2"><IconChip name="flutter" /><IconChip name="dart" /></div>
          <DartCode />
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:mt-auto lg:pt-4">
            {[["androidstudio", "Android", s.mobile.android], ["xcode", "iOS", s.mobile.ios]].map(([i, n, d]) => (
              <div key={n} className="flex items-center gap-3.5 rounded-2xl border border-fg/[0.08] bg-fg/[0.02] p-4">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-fg/[0.06]"><DevIcon name={i} size={24} /></span>
                <span><span className="block text-[15px] font-medium text-ink">{n}</span><span className="block text-[13px] text-muted">{d}</span></span>
              </div>
            ))}
          </div>
        </BentoCard>
        <BentoCard cat="data" filter={filter} className="md:col-span-3 lg:col-span-5">
          <CardHead label={s.filters.data} title={s.data.title} />
          <HubDiagram label={s.hub} />
          <div className="mt-4 flex flex-wrap gap-2"><IconChip name="firebase" /><IconChip name="sqlite" /><IconChip name="sqlserver" /></div>
        </BentoCard>
        <BentoCard cat="backend" filter={filter} className="md:col-span-3 lg:col-span-5">
          <CardHead label={s.filters.backend} title={s.backend.title} />
          <div dir="ltr" className="force-dark mt-5 rounded-2xl border border-white/[0.08] bg-[#0A0E17] p-4 text-left font-mono text-[12px] leading-[1.7]">
            <p><span className="text-emerald-300">GET</span> <span className="text-slate-300">/api/products/{"{id}"}</span> <span className="float-right text-emerald-300">200 OK</span></p>
            <p className="mt-2 text-slate-400">{"{"} <span className="text-[#7DD3FC]">&quot;productName&quot;</span>: <span className="text-[#34D399]">&quot;Apple&quot;</span>, <span className="text-[#7DD3FC]">&quot;description&quot;</span>: <span className="text-[#34D399]">&quot;Fresh Red Apple&quot;</span>, <span className="text-[#7DD3FC]">&quot;price&quot;</span>: <span className="text-[#FCD34D]">1.5</span>, <span className="text-[#7DD3FC]">&quot;unit&quot;</span>: <span className="text-[#34D399]">&quot;Kg&quot;</span> {"}"}</p>
          </div>
          <div dir="ltr" className="mt-4 flex flex-wrap gap-1.5 rtl:justify-end">
            {["Controller-Service", "DTOs", "DI", "AutoMapper", "Serilog", "JWT"].map((x) => <span key={x} className="rounded-md border border-fg/[0.1] px-2 py-1 font-mono text-[11px] text-muted">{x}</span>)}
          </div>
          <div className="mt-4 flex flex-wrap gap-2"><IconChip name="dotnet" /><IconChip name="csharp" /></div>
        </BentoCard>
        <BentoCard cat="languages" filter={filter} className="md:col-span-3 lg:col-span-4">
          <CardHead label={s.filters.languages} title={s.languages.title} />
          <div className="mt-5 grid grid-cols-2 gap-2">{["dart", "csharp", "java", "python"].map((n) => <IconChip key={n} name={n} />)}</div>
        </BentoCard>
        <BentoCard cat="tools" filter={filter} className="md:col-span-3 lg:col-span-4">
          <CardHead label={s.filters.tools} title={s.tools.title} />
          <div className="mt-5 flex flex-wrap gap-2">{["git", "github", "vscode", "androidstudio", "xcode", "postman", "figma"].map((n) => <IconChip key={n} name={n} />)}</div>
        </BentoCard>
        <BentoCard cat="practices" filter={filter} className="md:col-span-6 lg:col-span-4">
          <CardHead label={s.filters.practices} title={s.practices.title} />
          <ul className="mt-5 flex flex-wrap gap-1.5">{s.practices.items.map((x) => <li key={x} className="rounded-md border border-fg/[0.1] bg-fg/[0.02] px-2.5 py-1.5 text-[12.5px] text-ink-2">{x}</li>)}</ul>
        </BentoCard>
      </div>
    </section>
  );
}

/* ─────────────────────────── career timeline ─────────────────────────── */
const JOURNEY_META = { cayan: { accent: ACCENT.green, link: "https://anasmomani-cs.github.io/ecommerce_brochure/", tags: ["Flutter", "Dart", "C#", ".NET Core", "AutoMapper", "Serilog"] }, dot: { accent: ACCENT.indigo, tags: ["Flutter", "Firebase Auth", "Firestore", "REST APIs", "Geolocation", "Camera"] }, bau: { accent: "#94A3B8", tags: [] } };
const CRED_META = { dot130: { glyph: Smartphone }, yga: { glyph: Smartphone }, py: { icon: "python" }, fl: { icon: "flutter" } };

function TimelineItem({ item, open, onToggle, last }) {
  const { t } = useUI();
  const meta = JOURNEY_META[item.id];
  const expandable = item.points.length > 0;
  return (
    <li className="relative ps-10">
      {!last && <span aria-hidden className="absolute bottom-[-16px] start-[7px] top-[30px] w-px bg-fg/[0.1]" />}
      <span aria-hidden className="absolute start-0 top-[24px] grid h-[15px] w-[15px] place-items-center rounded-full border border-fg/20 bg-canvas">
        <span className="h-[5px] w-[5px] rounded-full" style={{ background: meta.accent }} />
      </span>
      <div className="surface relative overflow-hidden">
        <span aria-hidden className="glow-ring" />
        <button type="button" onClick={expandable ? onToggle : undefined} aria-expanded={expandable ? open : undefined} disabled={!expandable}
          className="relative z-[2] flex w-full items-start justify-between gap-4 p-5 text-start md:p-6 disabled:cursor-default">
          <span className="min-w-0">
            <span className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em]">
              <span className="tabular-nums text-muted">{item.when}</span>
              <span className="rounded-md border border-fg/[0.1] px-1.5 py-0.5 text-label">{item.type}</span>
            </span>
            <span className="mt-3 block text-[19px] font-semibold tracking-[-0.02em] text-ink">{item.title}</span>
            <span className="mt-1 block text-[14px] text-muted">{item.org}</span>
          </span>
          {expandable && (
            <motion.span animate={{ rotate: open ? 180 : 0 }} transition={SPRING} className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full border border-fg/[0.12] text-muted">
              <ChevronDown size={16} />
            </motion.span>
          )}
        </button>
        <AnimatePresence initial={false}>
          {open && expandable && (
            <motion.div key="d" initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }}
              transition={{ height: SPRING, opacity: { duration: 0.2, ease: EASE } }} className="relative z-[2] overflow-hidden">
              <div className="border-t border-fg/[0.08] px-5 pb-6 pt-5 md:px-6">
                <ul className="space-y-2.5">{item.points.map((p) => <li key={p} className="flex gap-3 text-[14.5px] leading-relaxed text-ink-2"><span className="mt-[9px] h-1 w-1 shrink-0 rounded-full" style={{ background: meta.accent }} />{p}</li>)}</ul>
                <div dir="ltr" className="mt-5 flex flex-wrap gap-1.5 rtl:justify-end">{meta.tags.map((x) => <span key={x} className="rounded-md border border-fg/[0.1] px-2 py-1 font-mono text-[11px] text-muted">{x}</span>)}</div>
                {meta.link && <a href={meta.link} target="_blank" rel="noreferrer" className="link-draw mt-5 inline-flex items-center gap-1 text-[14px] font-medium text-ink">{t.journey.caseStudy}<Out size={14} /></a>}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </li>
  );
}

function CredentialCard({ c }) {
  const { t } = useUI();
  const meta = CRED_META[c.id];
  const Glyph = meta.glyph;
  return (
    <TiltSurface as="article" max={7} className="group flex flex-col overflow-hidden p-6">
      <span aria-hidden className="pointer-events-none absolute inset-0 -translate-x-full bg-[linear-gradient(105deg,transparent_35%,rgb(var(--glare)/0.08)_50%,transparent_65%)] transition-transform duration-[1100ms] ease-out-expo group-hover:translate-x-full" />
      <div className="relative z-[2] flex h-full flex-col">
        <div className="flex items-start justify-between">
          <span className="grid h-12 w-12 place-items-center rounded-2xl border border-fg/[0.08] bg-fg/[0.04]">{Glyph ? <Glyph size={22} strokeWidth={1.7} className="text-ink" aria-hidden /> : <DevIcon name={meta.icon} size={24} />}</span>
          <span className="grid h-8 w-8 place-items-center rounded-full border border-fg/[0.1] text-label" title={t.journey.certification}><Award size={14} aria-hidden /></span>
        </div>
        <h3 className="mt-6 text-[20px] font-semibold tracking-[-0.02em] text-ink"><span className="sr-only">{t.journey.certification}: </span>{c.title}</h3>
        <p className="mt-1 text-[14px] text-muted">{c.issuer}</p>
        {c.note && <p className="mt-3 text-[13.5px] text-ink-2">{c.note}</p>}
        <p className="mt-auto pt-5"><span className="block border-t border-fg/[0.08] pt-4 font-mono text-[12px] tabular-nums text-muted">{c.when}</span></p>
      </div>
    </TiltSurface>
  );
}

function Journey() {
  const { t } = useUI();
  const j = t.journey;
  const [open, setOpen] = useState("cayan");
  return (
    <section id="journey" className="wrap scroll-mt-6 py-20 lg:py-24">
      <SectionHead index="04" label={j.label} title={j.title}>{j.intro}</SectionHead>
      <div className="mt-14 grid gap-10 lg:grid-cols-12 lg:gap-8">
        <ol className="space-y-4 lg:col-span-7">
          {j.items.map((it, i) => <TimelineItem key={it.id} item={it} last={i === j.items.length - 1} open={open === it.id} onToggle={() => setOpen(open === it.id ? null : it.id)} />)}
        </ol>
        <div className="grid content-start gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1 xl:grid-cols-2">
          {j.credentials.map((c) => <CredentialCard key={c.id} c={c} />)}
          <article className="surface relative p-6 sm:col-span-2 lg:col-span-1 xl:col-span-2">
            <span aria-hidden className="glow-ring" />
            <span className="relative z-[2] flex items-center gap-1.5 font-mono text-[10.5px] uppercase tracking-[0.14em] text-label"><Languages size={13} />{j.languagesTitle}</span>
            <dl className="relative z-[2] mt-4 divide-y divide-fg/[0.08]">
              {j.spoken.map(([l, lvl]) => (
                <div key={l} className="flex items-baseline justify-between gap-6 py-3">
                  <dt className="text-[16px] font-medium text-ink">{l}</dt>
                  <dd className="text-end text-[13.5px] text-muted">{lvl}</dd>
                </div>
              ))}
            </dl>
          </article>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────── contact ─────────────────────────────── */
function Contact() {
  const { t } = useUI();
  const c = t.contact;
  const time = useLocalTime();
  const [copied, setCopied] = useState(false);
  const emailRef = useRef(null);
  const copy = async () => {
    try { await navigator.clipboard.writeText(PROFILE.email); setCopied(true); }
    catch {
      const r = document.createRange(); r.selectNodeContents(emailRef.current);
      const s = window.getSelection(); s.removeAllRanges(); s.addRange(r); setCopied("select");
    }
    setTimeout(() => setCopied(false), 2000);
  };
  const tiles = [{ k: "github", l: "GitHub", v: PROFILE.github.handle, href: PROFILE.github.url }, { k: "linkedin", l: "LinkedIn", v: PROFILE.linkedin.handle, href: PROFILE.linkedin.url }];
  const [user, domain] = PROFILE.email.split("@");
  return (
    <section id="contact" className="wrap scroll-mt-6 pb-36 pt-20 lg:pt-24">
      <div className="surface relative overflow-hidden px-6 py-12 md:px-12 md:py-16">
        <span aria-hidden className="glow-ring" />
        <div aria-hidden className="pointer-events-none absolute -end-40 -top-40 h-[480px] w-[480px] rounded-full bg-[radial-gradient(closest-side,rgb(var(--accent)/0.16),transparent)]" />
        <div className="relative z-[2] grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-8">
          <div className="lg:col-span-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-label">05 · {c.label}</p>
            <h2 className="mt-4 max-w-[18ch] text-balance text-[clamp(34px,4.6vw,62px)] font-semibold leading-[1.04] tracking-[-0.04em] text-ink">{c.title}</h2>
            <a ref={emailRef} dir="ltr" href={`mailto:${PROFILE.email}`} className="link-draw mt-10 inline-block text-[clamp(21px,2.6vw,34px)] font-medium tracking-[-0.025em] text-ink">{user}<wbr />@{domain}</a>
            <div className="mt-5">
              <Magnetic>
                <Button variant="secondary" size="md" onClick={copy} aria-live="polite">
                  {copied === true ? <><Check size={15} />{c.copied}</> : copied === "select" ? <>{c.selected}</> : <><Copy size={15} />{c.copy}</>}
                </Button>
              </Magnetic>
            </div>
          </div>
          <div className="grid gap-3 lg:col-span-5">
            {tiles.map((x) => (
              <motion.a key={x.k} href={x.href} target="_blank" rel="noreferrer" whileHover={{ y: -2 }} transition={SPRING}
                className="group flex items-center gap-4 rounded-2xl border border-fg/[0.1] bg-fg/[0.03] p-4 transition-colors duration-200 ease-out-expo hover:border-fg/[0.22]">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-fg/[0.06]"><DevIcon name={x.k} size={22} /></span>
                <span className="min-w-0 flex-1"><span className="block text-[15px] font-medium text-ink">{x.l}</span><span dir="ltr" className="block truncate text-start font-mono text-[12px] text-label rtl:text-end">{x.v}</span></span>
                <Out size={18} className="text-label transition-transform duration-200 ease-out-expo group-hover:-translate-y-0.5" />
              </motion.a>
            ))}
            <p className="mt-3 flex items-center gap-2 font-mono text-[12px] text-label"><MapPin size={13} />{c.city} · {time} {c.local}</p>
          </div>
        </div>
      </div>
      <footer className="mt-8 flex flex-col justify-between gap-2 text-[13px] text-label sm:flex-row">
        <span>{c.footer}</span>
        <span>{c.credits}</span>
      </footer>
    </section>
  );
}

/* ─────────────────────────────── the dock ─────────────────────────────── */
const DOCK = [{ id: "top", key: "home", icon: House }, { id: "apps", key: "apps", icon: Smartphone }, { id: "stack", key: "stack", icon: Layers }, { id: "journey", key: "journey", icon: GraduationCap }, { id: "contact", key: "contact", icon: Mail }];

function DockItem({ mouseX, label, active, onClick, href, children, fine, className = "" }) {
  const ref = useRef(null);
  const [hover, setHover] = useState(false);
  const dist = useTransform(mouseX, (x) => { const b = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 }; return x - b.x - b.width / 2; });
  const size = useSpring(useTransform(dist, [-150, 0, 150], [44, 62, 44]), SPRING_OPTS);
  const Comp = href ? motion.a : motion.button;
  return (
    <div className={`relative flex flex-col items-center ${className}`}>
      <AnimatePresence>
        {hover && (
          <motion.span initial={{ opacity: 0, y: 6, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4, transition: { duration: 0.1 } }} transition={SPRING}
            className="pointer-events-none absolute -top-10 whitespace-nowrap rounded-lg border border-fg/[0.12] bg-panel px-2.5 py-1 text-[12px] text-ink shadow-lg">{label}</motion.span>
        )}
      </AnimatePresence>
      <Comp ref={ref} href={href} target={href ? "_blank" : undefined} rel={href ? "noreferrer" : undefined} type={href ? undefined : "button"}
        aria-label={label} aria-current={active ? "true" : undefined} onClick={onClick}
        onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}
        whileTap={{ scale: 0.92 }} style={fine ? { width: size, height: size } : { width: 44, height: 44 }}
        className={`grid place-items-center rounded-[14px] border transition-colors duration-200 ease-out-expo ${active ? "border-fg/[0.18] bg-fg/[0.12] text-ink" : "border-fg/[0.08] bg-fg/[0.04] text-muted hover:text-ink"}`}>
        {children}
      </Comp>
      {active && <motion.span layoutId="dock-dot" transition={SPRING} className="absolute -bottom-[7px] h-1 w-1 rounded-full bg-ink" />}
    </div>
  );
}

function ThemeToggle() {
  const { theme, toggleTheme, t } = useUI();
  const light = theme === "light";
  return (
    <button type="button" role="switch" aria-checked={light} aria-label={light ? t.nav.toDark : t.nav.toLight} title={light ? t.nav.toDark : t.nav.toLight} onClick={toggleTheme}
      className={`flex h-11 w-[74px] shrink-0 items-center rounded-[14px] border border-fg/[0.1] bg-fg/[0.05] p-1 ${light ? "justify-end" : "justify-start"}`} dir="ltr">
      <motion.span layout transition={SPRING} className="grid h-9 w-9 place-items-center rounded-[11px] bg-ink text-canvas shadow-[0_6px_16px_-6px_rgb(var(--accent)/0.7)]">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span key={theme} initial={{ rotate: -90, scale: 0.6, opacity: 0 }} animate={{ rotate: 0, scale: 1, opacity: 1 }} exit={{ rotate: 90, scale: 0.6, opacity: 0 }} transition={SPRING}>
            {light ? <Sun size={17} /> : <Moon size={17} />}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}

function Dock() {
  const { t } = useUI();
  const active = useActiveSection(DOCK.map((d) => d.id));
  const mouseX = useMotionValue(Infinity);
  const fine = useFinePointer();
  return (
    <motion.nav aria-label={t.nav.sections} initial={{ y: 90, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ ...SPRING, delay: 0.5 }}
      className="fixed inset-x-0 bottom-4 z-50 flex justify-center px-3 pb-[env(safe-area-inset-bottom)]">
      <motion.div onMouseMove={(e) => mouseX.set(e.clientX)} onMouseLeave={() => mouseX.set(Infinity)}
        className="flex h-[62px] items-end gap-1.5 rounded-[22px] border border-fg/[0.1] bg-panel/75 px-2 pb-[8px] shadow-[0_20px_60px_-20px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:gap-2 sm:px-2.5">
        <LayoutGroup id="dock">
          {DOCK.map((d) => { const Icon = d.icon; return <DockItem key={d.id} mouseX={mouseX} fine={fine} label={t.nav[d.key]} active={active === d.id} onClick={() => scrollToId(d.id)}><Icon size={19} strokeWidth={1.8} /></DockItem>; })}
        </LayoutGroup>
        <span aria-hidden className="mx-0.5 mb-2 h-7 w-px self-end bg-fg/[0.12]" />
        <ThemeToggle />
        <DockItem mouseX={mouseX} fine={fine} label="GitHub" href={PROFILE.github.url} className="hidden sm:flex"><DevIcon name="github" size={19} /></DockItem>
        <DockItem mouseX={mouseX} fine={fine} label="LinkedIn" href={PROFILE.linkedin.url} className="hidden sm:flex"><DevIcon name="linkedin" size={19} /></DockItem>
      </motion.div>
    </motion.nav>
  );
}

/* ─────────────────────────── CV quick look ─────────────────────────── */
const Q = createContext("");
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function HL({ children }) {
  const q = useContext(Q);
  const text = String(children);
  if (!q) return text;
  return text.split(new RegExp(`(${escapeRe(q)})`, "ig")).map((p, i) => (i % 2 ? <mark key={i} className="rounded-[3px] bg-[#FDE68A] px-[1px] text-inherit">{p}</mark> : p));
}
const sectionText = (s) => [s.title, ...(s.paragraphs || []), ...(s.rows || []).flat(), ...(s.items || []).flatMap((i) => [i.head, i.sub, i.meta, ...(i.bullets || []).flat()])].filter(Boolean).join(" \n ");
const countIn = (text, q) => (q ? (text.match(new RegExp(escapeRe(q), "ig")) || []).length : 0);

function CVDocument({ sections, query = "" }) {
  return (
    <Q.Provider value={query}>
      <article dir="ltr" lang="en" className="cv-sheet mx-auto w-full max-w-[760px] rounded-[6px] bg-white px-7 py-9 text-left text-[#0F172A] shadow-[0_30px_80px_-30px_rgba(2,6,23,0.45)] sm:px-12 sm:py-12">
        <header className="border-b border-slate-200 pb-5">
          <h2 className="text-[28px] font-semibold tracking-tight">{CV.name}</h2>
          <p className="mt-1 text-[14px] font-medium text-[#C2410C]">{CV.title}</p>
          <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-slate-600">
            <span>{CV.location}</span><span>{PROFILE.email}</span>
            <a href={PROFILE.linkedin.url} target="_blank" rel="noreferrer" className="underline decoration-slate-300 underline-offset-2">LinkedIn</a>
            <a href={PROFILE.github.url} target="_blank" rel="noreferrer" className="underline decoration-slate-300 underline-offset-2">GitHub</a>
          </p>
        </header>
        {sections.map((s) => (
          <section key={s.id} className="mt-6 break-inside-avoid">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500"><HL>{s.title}</HL></h3>
            {s.paragraphs?.map((p) => <p key={p} className="mt-2 text-[13.5px] leading-relaxed text-slate-700"><HL>{p}</HL></p>)}
            {s.rows && <dl className="mt-2 space-y-1.5 text-[13.5px] leading-relaxed">{s.rows.map(([k, v]) => <div key={k} className="sm:flex sm:gap-3"><dt className="shrink-0 font-semibold text-slate-800 sm:w-[190px]"><HL>{k}</HL></dt><dd className="text-slate-700"><HL>{v}</HL></dd></div>)}</dl>}
            {s.items?.map((it) => (
              <div key={it.head} className="mt-3">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <p className="text-[14px] font-semibold text-slate-900"><HL>{it.head}</HL></p>
                  {it.meta && <p className="font-mono text-[11.5px] text-slate-500"><HL>{it.meta}</HL></p>}
                </div>
                {it.sub && <p className="text-[13px] text-slate-600"><HL>{it.sub}</HL></p>}
                {it.bullets && <ul className="mt-1.5 space-y-1 text-[13.5px] leading-relaxed text-slate-700">{it.bullets.map(([b, d]) => <li key={b} className="flex gap-2"><span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-slate-400" /><span><strong className="font-semibold text-slate-800"><HL>{b}</HL></strong> <HL>{d}</HL></span></li>)}</ul>}
              </div>
            ))}
          </section>
        ))}
      </article>
    </Q.Provider>
  );
}

function CVModal({ open, onClose }) {
  const { t, cv } = useUI();
  const c = t.cv;
  const [q, setQ] = useState("");
  const [sec, setSec] = useState("all");
  const inputRef = useRef(null);
  const closeRef = useRef(null);
  const opener = useRef(null);
  useEffect(() => {
    if (!open) return;
    opener.current = document.activeElement;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const id = setTimeout(() => (window.matchMedia("(pointer: fine)").matches ? inputRef.current : closeRef.current)?.focus(), 60);
    return () => { document.documentElement.style.overflow = prev; window.removeEventListener("keydown", onKey); clearTimeout(id); opener.current?.focus?.(); };
  }, [open]);
  const query = q.trim();
  const shown = CV.sections.filter((s) => (sec === "all" || s.id === sec) && (!query || countIn(sectionText(s), query) > 0));
  const total = shown.reduce((n, s) => n + countIn(sectionText(s), query), 0);
  const note = EMBEDDED ? (cv.mode === "off" ? c.embedded : c.printOff) : null;
  const tool = "inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors duration-150";
  const print = () => { try { window.print(); } catch { /* blocked */ } };

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.16 } }} transition={{ duration: 0.2, ease: EASE }}>
            <div className="absolute inset-0 bg-canvas/60 backdrop-blur-md" onClick={onClose} aria-hidden />
            <motion.div role="dialog" aria-modal="true" aria-labelledby="cv-title"
              initial={{ y: 28, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 16, scale: 0.98, opacity: 0, transition: { duration: 0.16, ease: EASE } }} transition={SPRING}
              className="relative flex h-[92svh] w-full max-w-[940px] flex-col overflow-hidden rounded-t-[22px] border border-fg/[0.12] bg-panel/90 shadow-[0_40px_120px_-30px_rgba(0,0,0,0.6)] backdrop-blur-2xl sm:h-[88vh] sm:rounded-[22px]">
              {/* title bar */}
              <div className="flex items-center gap-3 border-b border-fg/[0.08] px-3 py-2.5 sm:px-4">
                <div className="flex items-center gap-2" dir="ltr">
                  <button ref={closeRef} type="button" onClick={onClose} aria-label={c.close} className="group grid h-11 w-11 place-items-center sm:h-6 sm:w-6">
                    <span className="grid h-3.5 w-3.5 place-items-center rounded-full bg-[#FF5F57] text-[#4D0000]"><X size={9} strokeWidth={3} className="opacity-0 group-hover:opacity-100" /></span>
                  </button>
                  <span aria-hidden className="hidden h-3.5 w-3.5 rounded-full bg-[#FEBC2E] sm:block" />
                  <span aria-hidden className="hidden h-3.5 w-3.5 rounded-full bg-[#28C840] sm:block" />
                </div>
                <div className="min-w-0 flex-1">
                  <p id="cv-title" className="truncate text-[13.5px] font-semibold text-ink">{c.title}</p>
                  <p className="truncate font-mono text-[11px] text-label" dir="ltr">{CV_FILE_NAME}</p>
                </div>
                <label className="relative hidden items-center sm:flex">
                  <span className="sr-only">{c.search}</span>
                  <Search size={14} className="pointer-events-none absolute start-2.5 text-label" aria-hidden />
                  <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape" && q) { e.stopPropagation(); setQ(""); } }} placeholder={c.search} type="search"
                    className="h-9 w-[220px] rounded-lg border border-fg/[0.12] bg-fg/[0.04] pe-3 ps-8 text-[13px] text-ink placeholder:text-label focus:border-fg/[0.3] focus:outline-none" />
                </label>
                <button type="button" onClick={print} disabled={!!EMBEDDED} title={EMBEDDED ? c.printOff : c.print}
                  className={`${tool} hidden text-ink hover:bg-fg/[0.07] disabled:cursor-not-allowed disabled:opacity-45 md:inline-flex`}><Printer size={15} aria-hidden />{c.print}</button>
                {cv.mode === "off"
                  ? <span title={c.saveOff} aria-disabled="true" className={`${tool} cursor-not-allowed bg-ink/80 text-canvas opacity-45`}><Download size={15} aria-hidden /><span className="hidden sm:inline">{c.download}</span></span>
                  : cv.mode === "save"
                    ? <button type="button" onClick={cv.save} aria-label={c.download} className={`${tool} bg-ink text-canvas hover:bg-ink/90 active:scale-[0.97]`}><Download size={15} aria-hidden /><span className="hidden sm:inline">{c.download}</span></button>
                    : <a href={CV_PDF_URL} download={CV_FILE_NAME} aria-label={c.download} className={`${tool} bg-ink text-canvas hover:bg-ink/90 active:scale-[0.97]`}><Download size={15} aria-hidden /><span className="hidden sm:inline">{c.download}</span></a>}
              </div>
              {/* filters */}
              <div className="flex items-center gap-3 border-b border-fg/[0.08] px-3 py-2 sm:px-4">
                <label className="relative flex flex-1 items-center sm:hidden">
                  <span className="sr-only">{c.search}</span>
                  <Search size={14} className="pointer-events-none absolute start-2.5 text-label" aria-hidden />
                  <input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Escape" && q) { e.stopPropagation(); setQ(""); } }} placeholder={c.search} type="search"
                    className="h-10 w-full rounded-lg border border-fg/[0.12] bg-fg/[0.04] pe-3 ps-8 text-[14px] text-ink placeholder:text-label focus:outline-none" />
                </label>
                <LayoutGroup id="cv-filters">
                  <div className="no-scrollbar hidden flex-1 gap-1 overflow-x-auto sm:flex" role="group" aria-label={c.title}>
                    {["all", ...CV.sections.map((s) => s.id)].map((id) => {
                      const on = sec === id;
                      return (
                        <button key={id} type="button" aria-pressed={on} onClick={() => setSec(id)} className="relative h-8 shrink-0 rounded-full px-3 text-[12.5px] font-medium" style={{ color: on ? "rgb(var(--canvas))" : "rgb(var(--muted))" }}>
                          {on && <motion.span layoutId="cv-chip" transition={SPRING} className="absolute inset-0 rounded-full bg-ink" />}
                          <span className="relative whitespace-nowrap">{id === "all" ? c.all : c.sections[id]}</span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
                {query && <span className="shrink-0 font-mono text-[11.5px] text-label" aria-live="polite">{c.matches(total)}</span>}
              </div>
              {/* the page */}
              <div className="flex-1 overflow-y-auto bg-canvas-2/80 px-3 py-6 sm:px-8 sm:py-8">
                {shown.length ? <CVDocument sections={shown} query={query} /> : <p className="mt-16 text-center text-[14px] text-muted">{c.none}</p>}
              </div>
              {note && <p className="border-t border-fg/[0.08] px-4 py-2 text-[12px] text-label">{note}</p>}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {open && createPortal(<div className="cv-print-root"><CVDocument sections={CV.sections} /></div>, document.body)}
    </>
  );
}

/* ─────────────────────────────── page ─────────────────────────────── */
function Toast({ msg }) {
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-28 z-[95] flex justify-center px-5">
      <AnimatePresence>
        {msg && (
          <motion.p key={msg.id} initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 4, transition: { duration: 0.15 } }}
            className="rounded-full border border-fg/[0.12] bg-panel/95 px-4 py-2.5 text-[13.5px] font-medium text-ink shadow-xl backdrop-blur-xl">{msg.text}</motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function useViewTransition() {
  return (update, e, kind) => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) { update(); return; }
    if (kind === "theme") root.classList.add("vt-theme");
    const vt = document.startViewTransition(() => flushSync(update));
    if (kind === "theme") {
      const b = e?.currentTarget?.getBoundingClientRect?.();
      const x = e?.detail ? e.clientX : b ? b.left + b.width / 2 : window.innerWidth / 2;
      const y = e?.detail ? e.clientY : b ? b.top + b.height / 2 : window.innerHeight - 40;
      const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 560, easing: "cubic-bezier(0.22, 1, 0.36, 1)", pseudoElement: "::view-transition-new(root)" })).catch(() => {});
    }
    vt.finished.finally(() => root.classList.remove("vt-theme"));
  };
}

function ensureArabicFont() {
  if (document.getElementById("font-ar")) return;
  const l = document.createElement("link");
  l.id = "font-ar"; l.rel = "stylesheet";
  l.href = "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap";
  document.head.appendChild(l);
}

export default function App() {
  const [lang, setLangState] = useState(() => (read("aa-lang", "en") === "ar" ? "ar" : "en"));
  const [theme, setThemeState] = useState(() => (read("aa-mode", "dark") === "light" ? "light" : "dark"));
  const [project, setProject] = useState(PROJECTS[0].id);
  const [cvOpen, setCvOpen] = useState(false);
  const transition = useViewTransition();
  const t = CONTENT[lang];
  const tRef = useRef(t);
  tRef.current = t;
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(0);
  const notify = (text) => { clearTimeout(toastTimer.current); setToast({ text, id: Date.now() }); toastTimer.current = setTimeout(() => setToast(null), 3600); };
  const cv = useCvDownload(notify, tRef);
  useBorderLight();

  useEffect(() => {
    const d = document.documentElement;
    d.lang = lang; d.dir = t.dir; save("aa-lang", lang);
    if (lang === "ar") ensureArabicFont();
    document.title = lang === "ar" ? "أنس المومني · مطوّر تطبيقات موبايل" : "Anas Almomani Portfolio";
  }, [lang]);
  useEffect(() => {
    document.documentElement.dataset.mode = theme; save("aa-mode", theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0B0F19" : "#F8FAFC");
  }, [theme]);
  useEffect(() => {
    const p = PROJECTS.find((x) => x.id === project);
    document.documentElement.style.setProperty("--accent", p.rgb);
  }, [project]);

  const value = useMemo(() => ({
    lang, t, theme, project, setProject, cv,
    setLang: (l, e) => { if (l !== lang) transition(() => setLangState(l), e, "lang"); },
    toggleTheme: (e) => transition(() => setThemeState((m) => (m === "dark" ? "light" : "dark")), e, "theme"),
    openCV: () => setCvOpen(true),
  }), [lang, theme, project, cv.mode]);

  return (
    <UI.Provider value={value}>
      <MotionConfig reducedMotion="user" transition={SPRING}>
        <a href="#main" className="sr-only z-[90] rounded-full bg-ink px-4 py-2 text-[14px] font-medium text-canvas focus:not-sr-only focus:fixed focus:start-4 focus:top-4">{t.skip}</a>
        <Atmosphere />
        <div className="relative z-10">
          <Hero />
          <main id="main" className="overflow-x-clip">
            <Studio />
            <Arsenal />
            <Journey />
            <Contact />
          </main>
        </div>
        <Dock />
        <CVModal open={cvOpen} onClose={() => setCvOpen(false)} />
        <Toast msg={toast} />
        <div aria-hidden className="grain" />
      </MotionConfig>
    </UI.Provider>
  );
}
