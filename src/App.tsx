import "./App.css";
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Lanyard from "./components/Lanyard";
import Shuffle from "./components/Shuffle";
import CertificateStack from "./components/CertificateStack";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import PillNav from "./components/PillNav";
import ConstellationBg from "./components/ConstellationBg";
import LoadingScreen from "./components/LoadingScreen";
import photo from "./assets/photo.jpg";

// ── react-icons ──────────────────────────────────────────────
import {
  SiJavascript,
  SiTypescript,
  SiExpo,
  SiFirebase,
  SiReact,
  SiHtml5,
  SiCss,
  SiTailwindcss,
  SiVite,
  SiFigma,
  SiLaravel,
  SiPhp,
  SiMysql,
  SiNodedotjs,
  SiGithub,
  SiAndroidstudio,
} from "react-icons/si";
import { VscVscode } from "react-icons/vsc";
import { TbApi } from "react-icons/tb";

type LogoItem =
  | { node: React.ReactNode; href?: string; title?: string; ariaLabel?: string }
  | { src: string; alt?: string; href?: string; title?: string; srcSet?: string; sizes?: string; width?: number; height?: number };

interface LogoLoopProps {
  logos: LogoItem[];
  speed?: number;
  direction?: "left" | "right" | "up" | "down";
  width?: number | string;
  logoHeight?: number;
  gap?: number;
  pauseOnHover?: boolean;
  hoverSpeed?: number;
  fadeOut?: boolean;
  fadeOutColor?: string;
  scaleOnHover?: boolean;
  renderItem?: (item: LogoItem, key: React.Key) => React.ReactNode;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

const ANIM_CFG = { SMOOTH_TAU: 0.25, MIN_COPIES: 2, COPY_HEADROOM: 2 } as const;
const toCss = (v?: number | string) => (typeof v === "number" ? `${v}px` : v ?? undefined);

function useResizeObs(cb: () => void, els: React.RefObject<Element | null>[], deps: React.DependencyList) {
  useEffect(() => {
    if (!window.ResizeObserver) {
      window.addEventListener("resize", cb);
      cb();
      return () => window.removeEventListener("resize", cb);
    }
    const obs = els.map((r) => {
      if (!r.current) return null;
      const o = new ResizeObserver(cb);
      o.observe(r.current);
      return o;
    });
    cb();
    return () => obs.forEach((o) => o?.disconnect());
  }, deps);
}

function useImgLoader(seqRef: React.RefObject<HTMLUListElement | null>, onLoad: () => void, deps: React.DependencyList) {
  useEffect(() => {
    const imgs = seqRef.current?.querySelectorAll("img") ?? [];
    if (!imgs.length) { onLoad(); return; }
    let rem = imgs.length;
    const done = () => { if (--rem === 0) onLoad(); };
    imgs.forEach((img) => {
      const h = img as HTMLImageElement;
      if (h.complete) done();
      else {
        h.addEventListener("load", done, { once: true });
        h.addEventListener("error", done, { once: true });
      }
    });
    return () => imgs.forEach((img) => {
      img.removeEventListener("load", done);
      img.removeEventListener("error", done);
    });
  }, deps);
}

function useAnimLoop(trackRef: React.RefObject<HTMLDivElement | null>, vel: number, sw: number, sh: number, hovered: boolean, hSpd: number | undefined, vert: boolean) {
  const rafRef = useRef<number | null>(null);
  const lastTs = useRef<number | null>(null);
  const offset = useRef(0);
  const curVel = useRef(0);
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const sz = vert ? sh : sw;
    if (sz > 0) {
      offset.current = ((offset.current % sz) + sz) % sz;
      track.style.transform = vert
        ? `translate3d(0,${-offset.current}px,0)`
        : `translate3d(${-offset.current}px,0,0)`;
    }
    const animate = (ts: number) => {
      if (lastTs.current === null) lastTs.current = ts;
      const dt = Math.max(0, ts - lastTs.current) / 1000;
      lastTs.current = ts;
      const target = hovered && hSpd !== undefined ? hSpd : vel;
      curVel.current += (target - curVel.current) * (1 - Math.exp(-dt / ANIM_CFG.SMOOTH_TAU));
      if (sz > 0) {
        const next = ((offset.current + curVel.current * dt) % sz + sz) % sz;
        offset.current = next;
        track.style.transform = vert
          ? `translate3d(0,${-next}px,0)`
          : `translate3d(${-next}px,0,0)`;
      }
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
      lastTs.current = null;
    };
  }, [vel, sw, sh, hovered, hSpd, vert]);
}

const LogoLoop = React.memo<LogoLoopProps>(({
  logos, speed = 120, direction = "left", width = "100%",
  logoHeight = 28, gap = 32, pauseOnHover, hoverSpeed,
  fadeOut = false, fadeOutColor, scaleOnHover = false,
  renderItem, ariaLabel = "Tech logos", className, style,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const seqRef = useRef<HTMLUListElement>(null);
  const [sw, setSw] = useState(0);
  const [sh, setSh] = useState(0);
  const [copies, setCopies] = useState<number>(ANIM_CFG.MIN_COPIES);
  const [hovered, setHovered] = useState(false);

  const effHSpd = useMemo(() => {
    if (hoverSpeed !== undefined) return hoverSpeed;
    if (pauseOnHover === true) return 0;
    if (pauseOnHover === false) return undefined;
    return 0;
  }, [hoverSpeed, pauseOnHover]);

  const vert = direction === "up" || direction === "down";
  const targetVel = useMemo(() => {
    const mag = Math.abs(speed);
    const d = vert ? (direction === "up" ? 1 : -1) : (direction === "left" ? 1 : -1);
    return mag * d * (speed < 0 ? -1 : 1);
  }, [speed, direction, vert]);

  const updateDims = useCallback(() => {
    const cw = containerRef.current?.clientWidth ?? 0;
    const rect = seqRef.current?.getBoundingClientRect?.();
    const rw = rect?.width ?? 0;
    const rh = rect?.height ?? 0;
    if (vert) {
      const ph = containerRef.current?.parentElement?.clientHeight ?? 0;
      if (containerRef.current && ph > 0) containerRef.current.style.height = `${Math.ceil(ph)}px`;
      if (rh > 0) {
        setSh(Math.ceil(rh));
        const vh = containerRef.current?.clientHeight ?? ph;
        setCopies(Math.max(ANIM_CFG.MIN_COPIES, Math.ceil(vh / rh) + ANIM_CFG.COPY_HEADROOM));
      }
    } else if (rw > 0) {
      setSw(Math.ceil(rw));
      setCopies(Math.max(ANIM_CFG.MIN_COPIES, Math.ceil(cw / rw) + ANIM_CFG.COPY_HEADROOM));
    }
  }, [vert]);

  useResizeObs(updateDims, [containerRef, seqRef], [logos, gap, logoHeight, vert]);
  useImgLoader(seqRef, updateDims, [logos, gap, logoHeight, vert]);
  useAnimLoop(trackRef, targetVel, sw, sh, hovered, effHSpd, vert);

  const cssVars = useMemo(() => ({
    "--logoloop-gap": `${gap}px`,
    "--logoloop-logoHeight": `${logoHeight}px`,
    ...(fadeOutColor && { "--logoloop-fadeColor": fadeOutColor }),
  }) as React.CSSProperties, [gap, logoHeight, fadeOutColor]);

  const rootCls = useMemo(() => [
    "logoloop",
    vert ? "logoloop--vertical" : "logoloop--horizontal",
    fadeOut && "logoloop--fade",
    scaleOnHover && "logoloop--scale-hover",
    className,
  ].filter(Boolean).join(" "), [vert, fadeOut, scaleOnHover, className]);

  const onEnter = useCallback(() => { if (effHSpd !== undefined) setHovered(true); }, [effHSpd]);
  const onLeave = useCallback(() => { if (effHSpd !== undefined) setHovered(false); }, [effHSpd]);

  const renderLogo = useCallback((item: LogoItem, key: React.Key) => {
    if (renderItem) return <li className="logoloop__item" key={key} role="listitem">{renderItem(item, key)}</li>;
    const isNode = "node" in item;
    const content = isNode
      ? <span className="logoloop__node">{(item as any).node}</span>
      : <img src={(item as any).src} srcSet={(item as any).srcSet} sizes={(item as any).sizes} width={(item as any).width} height={(item as any).height} alt={(item as any).alt ?? ""} loading="lazy" decoding="async" draggable={false} />;
    const label = isNode ? ((item as any).ariaLabel ?? (item as any).title) : ((item as any).alt ?? (item as any).title);
    const inner = (item as any).href
      ? <a className="logoloop__link" href={(item as any).href} aria-label={label || "logo"} target="_blank" rel="noreferrer noopener">{content}</a>
      : content;
    return <li className="logoloop__item" key={key} role="listitem">{inner}</li>;
  }, [renderItem]);

  const lists = useMemo(() => Array.from({ length: copies }, (_, ci) => (
    <ul className="logoloop__list" key={`copy-${ci}`} role="list" aria-hidden={ci > 0} ref={ci === 0 ? seqRef : undefined}>
      {logos.map((item, ii) => renderLogo(item, `${ci}-${ii}`))}
    </ul>
  )), [copies, logos, renderLogo]);

  const cStyle = useMemo((): React.CSSProperties => ({
    width: vert ? (toCss(width) === "100%" ? undefined : toCss(width)) : (toCss(width) ?? "100%"),
    ...cssVars,
    ...style,
  }), [width, cssVars, style, vert]);

  return (
    <div ref={containerRef} className={rootCls} style={cStyle} role="region" aria-label={ariaLabel}>
      <div className="logoloop__track" ref={trackRef} onMouseEnter={onEnter} onMouseLeave={onLeave}>
        {lists}
      </div>
    </div>
  );
});
LogoLoop.displayName = "LogoLoop";

interface SkillItem {
  name: string;
  icon: React.ReactNode;
  color: string;
  level: number;
  href: string;
}

interface SkillCategory {
  label: string;
  skills: SkillItem[];
}

const iconSize = 28;

const skillCategories: SkillCategory[] = [
  {
    label: "Mobile / App Development",
    skills: [
      { name: "React Native", icon: <SiReact size={iconSize} color="#61DAFB" />, color: "#61DAFB", level: 85, href: "https://reactnative.dev" },
      { name: "JavaScript", icon: <SiJavascript size={iconSize} color="#F7DF1E" />, color: "#F7DF1E", level: 85, href: "https://developer.mozilla.org/en-US/docs/Web/JavaScript" },
      { name: "TypeScript", icon: <SiTypescript size={iconSize} color="#3178C6" />, color: "#3178C6", level: 95, href: "https://www.typescriptlang.org" },
      { name: "Expo", icon: <SiExpo size={iconSize} color="#ffffff" />, color: "#ffffff", level: 90, href: "https://expo.dev" },
      { name: "Firebase", icon: <SiFirebase size={iconSize} color="#FFCA28" />, color: "#FFCA28", level: 95, href: "https://firebase.google.com" },
    ],
  },
  {
    label: "Frontend",
    skills: [
      { name: "React", icon: <SiReact size={iconSize} color="#61DAFB" />, color: "#61DAFB", level: 90, href: "https://react.dev" },
      { name: "HTML", icon: <SiHtml5 size={iconSize} color="#E34F26" />, color: "#E34F26", level: 85, href: "https://developer.mozilla.org/en-US/docs/Web/HTML" },
      { name: "CSS", icon: <SiCss size={iconSize} color="#1572B6" />, color: "#1572B6", level: 85, href: "https://developer.mozilla.org/en-US/docs/Web/CSS" },
      { name: "Tailwind CSS", icon: <SiTailwindcss size={iconSize} color="#06B6D4" />, color: "#06B6D4", level: 75, href: "https://tailwindcss.com" },
      { name: "Vite", icon: <SiVite size={iconSize} color="#646CFF" />, color: "#646CFF", level: 80, href: "https://vite.dev" },
      { name: "Figma to Code", icon: <SiFigma size={iconSize} color="#F24E1E" />, color: "#F24E1E", level: 80, href: "https://www.figma.com" },
    ],
  },
  {
    label: "Backend",
    skills: [
      { name: "Laravel", icon: <SiLaravel size={iconSize} color="#FF2D20" />, color: "#FF2D20", level: 70, href: "https://laravel.com" },
      { name: "PHP", icon: <SiPhp size={iconSize} color="#777BB4" />, color: "#777BB4", level: 70, href: "https://www.php.net" },
      { name: "MySQL", icon: <SiMysql size={iconSize} color="#4479A1" />, color: "#4479A1", level: 75, href: "https://www.mysql.com" },
      { name: "Node.js", icon: <SiNodedotjs size={iconSize} color="#339933" />, color: "#339933", level: 75, href: "https://nodejs.org" },
      { name: "REST API", icon: <TbApi size={iconSize} color="#00c8ff" />, color: "#00c8ff", level: 70, href: "https://restfulapi.net" },
    ],
  },
  {
    label: "Tools & Apps",
    skills: [
      { name: "VS Code", icon: <VscVscode size={iconSize} color="#007ACC" />, color: "#007ACC", level: 85, href: "https://code.visualstudio.com" },
      { name: "Git & GitHub", icon: <SiGithub size={iconSize} color="#ffffff" />, color: "#ffffff", level: 85, href: "https://github.com" },
      { name: "Figma", icon: <SiFigma size={iconSize} color="#F24E1E" />, color: "#F24E1E", level: 85, href: "https://www.figma.com" },
      { name: "Android Studio", icon: <SiAndroidstudio size={iconSize} color="#3DDC84" />, color: "#3DDC84", level: 95, href: "https://developer.android.com/studio" },
      { name: "Expo Go", icon: <SiExpo size={iconSize} color="#ffffff" />, color: "#ffffff", level: 90, href: "https://expo.dev/go" },
    ],
  },
];

function SkillIcon({ skill }: { skill: SkillItem }) {
  const [hovered, setHovered] = useState(false);
  const [barWidth, setBarWidth] = useState(0);

  const handleEnter = () => {
    setHovered(true);
    setTimeout(() => setBarWidth(skill.level), 50);
  };
  const handleLeave = () => {
    setHovered(false);
    setBarWidth(0);
  };

  return (
    <div
      className="skill-icon-item"
      style={{ "--skill-color": skill.color } as React.CSSProperties}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
    >
      <a href={skill.href} target="_blank" rel="noreferrer noopener" className="skill-icon-link" aria-label={skill.name}>
        {skill.icon}
      </a>
      <div className={`skill-tooltip${hovered ? " skill-tooltip--visible" : ""}`}>
        <div className="skill-tooltip-icon">{skill.icon}</div>
        <div className="skill-tooltip-body">
          <span className="skill-tooltip-name">{skill.name}</span>
          <div className="skill-tooltip-bar-wrap">
            <div className="skill-tooltip-bar" style={{ width: `${barWidth}%`, background: `linear-gradient(90deg, ${skill.color}, #fff)` }} />
          </div>
          <span className="skill-tooltip-percent" style={{ color: skill.color }}>{skill.level}%</span>
        </div>
      </div>
    </div>
  );
}

function buildCategoryLogos(skills: SkillItem[]): LogoItem[] {
  return skills.map((s) => ({ node: <SkillIcon skill={s} />, title: s.name }));
}

function ProficiencyBar({ skill, visible }: { skill: SkillItem; visible: boolean }) {
  const [barWidth, setBarWidth] = useState(0);

  useEffect(() => {
    if (visible) {
      const t = setTimeout(() => setBarWidth(skill.level), 80);
      return () => clearTimeout(t);
    } else {
      setBarWidth(0);
    }
  }, [visible, skill.level]);

  return (
    <div className="prof-item" style={{ "--skill-color": skill.color } as React.CSSProperties}>
      <div className="prof-item-left">
        <span className="prof-icon">{skill.icon}</span>
        <span className="prof-name">{skill.name}</span>
      </div>
      <div className="prof-item-right">
        <div className="prof-bar-wrap">
          <div className="prof-bar" style={{ width: `${barWidth}%`, background: `linear-gradient(90deg, ${skill.color}, rgba(255,255,255,0.6))` }} />
        </div>
        <span className="prof-percent" style={{ color: skill.color }}>{skill.level}%</span>
      </div>
    </div>
  );
}

const tabLabels = ["Mobile", "Frontend", "Backend", "Tools"];

function ProficiencySection() {
  const [activeTab, setActiveTab] = useState(0);
  const [visible, setVisible] = useState(true);

  const handleTab = (idx: number) => {
    if (idx === activeTab) return;
    setVisible(false);
    setTimeout(() => { setActiveTab(idx); setVisible(true); }, 180);
  };

  const currentSkills = skillCategories[activeTab].skills;

  return (
    <section className="proficiency-section">
      <span className="corner-tl" />
      <span className="corner-tr" />
      <span className="corner-bl" />
      <span className="corner-br" />
      <div className="prof-header">
        <div className="prof-header-left">
          <p className="about-tag" style={{ margin: 0 }}>03 // PROFICIENCY &nbsp;&nbsp;&lt;/&gt;</p>
          <h2 className="prof-title">Skill Levels</h2>
        </div>
        <div className="prof-tabs">
          {tabLabels.map((label, idx) => (
            <button
              key={label}
              className={`prof-tab${activeTab === idx ? " prof-tab--active" : ""}`}
              onClick={() => handleTab(idx)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className={`prof-grid${visible ? " prof-grid--visible" : ""}`}>
        {currentSkills.map((skill) => (
          <ProficiencyBar key={skill.name} skill={skill} visible={visible} />
        ))}
      </div>
    </section>
  );
}

// ── App ───────────────────────────────────────────────────────
function App() {
  // ✅ FIX: Properly declare loading state
  const [loading, setLoading] = useState(true);

  return (
    <>
      {/* ✅ FIX: LoadingScreen with proper onComplete handler */}
      {loading && (
        <LoadingScreen
          onComplete={() => setLoading(false)}
          name="NaokiPadasas"
        />
      )}

      {/* ✅ FIX: Only render main content after loading is done */}
      {!loading && (
        <>
          {/* CONSTELLATION BACKGROUND — fixed, behind everything */}
          <ConstellationBg />

          <main className="portfolio-page">
            <PillNav
              items={[
                { label: "Home",        href: "#home" },
                { label: "About",       href: "#about" },
                { label: "Certificate", href: "#certificate" },
                { label: "Project",     href: "#project" },
                { label: "Contact",     href: "#contact" },
              ]}
            />

            {/* HERO */}
            <section id="home" className="hero-section">
              <Shuffle
                text="PORTFOLIO"
                tag="h1"
                className="hero-title"
                textAlign="left"
                shuffleDirection="right"
                duration={0.4}
                animationMode="evenodd"
                shuffleTimes={1}
                ease="power3.out"
                stagger={0.04}
                threshold={0.1}
                triggerOnce={true}
                triggerOnHover={false}
                respectReducedMotion={true}
                loop={true}
                loopDelay={3}
              />
              <div className="hero-lanyard">
                <Lanyard position={[0, 0, 30]} gravity={[0, -40, 0]} fov={18} transparent={true} />
              </div>
            </section>

            {/* ABOUT + SKILLS */}
            <section id="about" className="info-section">
              <div className="glass-card about-card">
                <span className="scan-line" />
                <span className="corner-tl" />
                <span className="corner-tr" />
                <span className="corner-bl" />
                <span className="corner-br" />
                <p className="about-tag">01 // ABOUT &nbsp;&nbsp;&lt;/&gt;</p>
                <div className="about-main-row">
                  <div className="about-left">
                    <h2 className="about-title">About <span className="about-title-accent">Me</span></h2>
                    <p className="about-role">Mobile App Developer • React Native • Firebase</p>
                    <p className="about-bio">
                      I am a BSIT graduate and an aspiring Mobile App Developer focused on building modern mobile applications using React Native, TypeScript, and Expo.
                      My development focus is on mobile application systems integrated with Firebase, including authentication, database management, and real-time data handling.
                      Passionate about UI/UX design and creating clean, realistic, user-friendly interfaces.
                      Continuously improving through personal and academic projects, exploring design systems and best practices.
                      To become a professional mobile app developer building scalable real-world applications.
                    </p>
                    <div className="about-stack">
                      <span>React Native</span>
                      <span>TypeScript</span>
                      <span>Expo</span>
                      <span>Firebase</span>
                    </div>
                    <div className="about-divider" />
                    <div className="edu-block">
                      <div className="edu-left">
                        <div className="edu-header">
                          <div className="edu-icon-box">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#00c8ff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                              <path d="M6 12v5c3 3 9 3 12 0v-5" />
                            </svg>
                          </div>
                          <span className="edu-label">EDUCATION</span>
                        </div>
                        <p className="edu-title">Holy Cross of Davao College</p>
                        <p className="edu-sub">Bachelor of Science in Information Technology</p>
                        <p className="edu-year">2025 — 2026</p>
                      </div>
                      <div className="edu-right">
                        <svg className="edu-cap-large" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                          <ellipse cx="50" cy="62" rx="22" ry="8" fill="#0c1824" stroke="#00c8ff" strokeWidth="1.2" />
                          <rect x="28" y="48" width="44" height="16" fill="#0c1824" stroke="#00c8ff" strokeWidth="1.2" />
                          <ellipse cx="50" cy="48" rx="22" ry="8" fill="#10202e" stroke="#00c8ff" strokeWidth="1.2" />
                          <path d="M50 12 L92 34 L50 56 L8 34 Z" fill="#0a1620" stroke="#00c8ff" strokeWidth="1.5" />
                          <circle cx="50" cy="34" r="2.5" fill="#00c8ff" />
                          <line x1="50" y1="34" x2="78" y2="46" stroke="#00c8ff" strokeWidth="1.2" />
                          <line x1="78" y1="46" x2="78" y2="64" stroke="#00c8ff" strokeWidth="1.2" />
                          <circle cx="78" cy="68" r="4" fill="#00c8ff" opacity="0.8" />
                        </svg>
                      </div>
                    </div>
                    <div className="about-divider" />
                    <div className="about-socials">
                      <a href="https://www.facebook.com/share/1BfRWrDLhS/" className="social-btn" aria-label="Facebook" target="_blank" rel="noreferrer">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
                      </a>
                      <a href="https://www.instagram.com/imnottnaoki?igsh=ODhzNTFiejN2N20=" className="social-btn" aria-label="Instagram" target="_blank" rel="noreferrer">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="2" y="2" width="20" height="20" rx="5" /><circle cx="12" cy="12" r="4" /></svg>
                      </a>
                      <a href="https://mail.google.com/mail/?view=cm&fs=1&to=padasasnaoki@gmail.com&su=Portfolio%20Inquiry" target="_blank" rel="noreferrer" className="social-btn" aria-label="Gmail">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 4h16v16H4z" /><path d="M4 4l8 7 8-7" /></svg>
                      </a>
                      <a href="https://github.com/NaokiPadasas" className="social-btn" aria-label="GitHub" target="_blank" rel="noreferrer">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M12 1C5.9 1 1 5.9 1 12c0 4.9 3.2 9 7.6 10.4.6.1.8-.3.8-.6v-2.2c-3.1.7-3.8-1.5-3.8-1.5-.5-1.2-1.2-1.5-1.2-1.5-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 .1.8 2 .8 2 1.2.8 3 .6 3.7.4.1-.8.4-1.3.7-1.6-2.5-.3-5.2-1.2-5.2-5.3 0-1.2.4-2.2 1.1-3-.1-.3-.5-1.5.1-3.1 0 0 .9-.3 3 .9.9-.2 1.8-.3 2.7-.3.9 0 1.8.1 2.7.3 2.1-1.2 3-.9 3-.9.6 1.6.2 2.8.1 3.1.7.8 1.1 1.8 1.1 3 0 4.1-2.7 5-5.2 5.3.4.3.8.9.8 1.9v2.8c0 .3.2.7.8.6C19.8 21 23 16.9 23 12 23 5.9 18.1 1 12 1z" />
                        </svg>
                      </a>
                    </div>
                  </div>
                  <div className="about-right">
                    <div className="avatar-wrap">
                      <svg width="0" height="0" style={{ position: "absolute" }}>
                        <defs>
                          <filter id="sharpen">
                            <feConvolveMatrix order="3" kernelMatrix="0 -1 0 -1 5 -1 0 -1 0" preserveAlpha="true" />
                          </filter>
                        </defs>
                      </svg>
                      <div className="avatar-img-wrap">
                        <img src={photo} alt="Naoki Padasas" className="avatar-img" />
                      </div>
                      <span className="avatar-ring1" />
                      <span className="avatar-ring2" />
                    </div>
                    <div className="avatar-status">
                      <span className="status-dot" />
                      <span className="status-text">available</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="glass-card skills-card">
                <span className="corner-tl" />
                <span className="corner-tr" />
                <span className="corner-bl" />
                <span className="corner-br" />
                <p className="about-tag">02 // SKILLS &nbsp;&nbsp;&lt;/&gt;</p>
                <h2>Technical Skills</h2>
                <p className="skills-sub">Hover for proficiency · Click to visit</p>
                {skillCategories.map((category, idx) => (
                  <div key={category.label} className="skill-category-row">
                    <p className="skill-category-label">{category.label}</p>
                    <div className="logoloop-wrapper">
                      <LogoLoop
                        logos={buildCategoryLogos(category.skills)}
                        speed={55}
                        direction={idx % 2 === 0 ? "right" : "left"}
                        logoHeight={60}
                        gap={24}
                        hoverSpeed={0}
                        fadeOut
                        fadeOutColor="#0d0e13"
                        ariaLabel={category.label}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* PROFICIENCY SECTION */}
            <ProficiencySection />

            {/* MARQUEE */}
            <section className="creative-section">
              <div className="marquee">
                <div className="marquee-track">
                  <span>CERTIFICATES</span><b>✳</b>
                  <span>PROJECTS</span><b>✳</b>
                  <span>REACH OUT</span><b>✳</b>
                  <span>CERTIFICATES</span><b>✳</b>
                  <span>PROJECTS</span><b>✳</b>
                  <span>REACH OUT</span><b>✳</b>
                  <span>CERTIFICATES</span><b>✳</b>
                  <span>PROJECTS</span><b>✳</b>
                  <span>REACH OUT</span><b>✳</b>
                </div>
              </div>
            </section>

            {/* CERTIFICATES SECTION */}
            <section id="certificate">
              <CertificateStack />
            </section>

            {/* PROJECTS SECTION */}
            <section id="project">
              <Projects />
            </section>

            {/* CONTACT */}
            <section id="contact">
              <Contact />
            </section>
          </main>
        </>
      )}
    </>
  );
}

export default App;