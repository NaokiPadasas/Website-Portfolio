import { useState, useCallback } from "react";
import "./Projects.css";

import inv1 from "../assets/projects/inventory-1.png";
import inv2 from "../assets/projects/inventory-2.png";
import inv3 from "../assets/projects/inventory-3.png";
import bpi1 from "../assets/projects/bpi-1.png";
import bpi2 from "../assets/projects/bpi-2.png";
import bpi3 from "../assets/projects/bpi-3.png";
import bpi4 from "../assets/projects/bpi-4.png";
import budget1 from "../assets/projects/easybudget-1.png";
import budget2 from "../assets/projects/easybudget-2.png";
import budget3 from "../assets/projects/easybudget-3.png";
import budget4 from "../assets/projects/easybudget-4.png";
import todo1 from "../assets/projects/mytodo-1.png";
import todo2 from "../assets/projects/mytodo-2.png";
import todo3 from "../assets/projects/mytodo-3.png";

type ProjectType = "web" | "app";

type Project = {
  id: number;
  title: string;
  description: string;
  type: ProjectType;
  status: "Completed" | "In Progress";
  tools: string[];
  images: string[];
  github?: string;
  live?: string;
};


const PROJECTS: Project[] = [
  {
    id: 1,
    title: "Inventory System",
    description: "A web-based inventory management system with real-time stock tracking, product management, and reporting dashboard.",
    type: "web",
    status: "Completed",
    tools: ["Laravel", "PHP", "MySQL"],
    images: [inv1, inv2, inv3],
    github: "https://github.com/NaokiPadasas/Inventory-System",
  },
  {
    id: 2,
    title: "Bureau of Plant Industry Travel Management System",
    description: "A travel management system for BPI that handles travel requests, approvals, and itinerary management.",
    type: "web",
    status: "In Progress",
    tools: ["Laravel", "PHP", "MySQL"],
    images: [bpi1, bpi2, bpi3, bpi4],
    github: "#",
  },
  {
    id: 4,
    title: "EasyBudget",
    description: "A mobile budget tracking app that helps users manage their finances, track expenses, and set savings goals.",
    type: "app",
    status: "Completed",
    tools: ["React Native", "TypeScript", "Firebase", "Expo"],
    images: [budget1, budget2, budget3, budget4],
    github: "https://github.com/NaokiPadasas/EasyBudget-Simple-Tracking",
  },
  {
    id: 5,
    title: "My Todo App",
    description: "A clean and minimal task management mobile app with categories, priorities, and deadline reminders.",
    type: "app",
    status: "Completed",
    tools: ["React Native", "TypeScript", "Firebase", "Expo"],
    images: [todo1, todo2, todo3],
    github: "https://github.com/NaokiPadasas/My-Todo-App",
  },
];

// ── ProjectCard ───────────────────────────────────────────────
function ProjectCard({ project }: { project: Project }) {
  const [current, setCurrent] = useState(0);
  const len = project.images.length;

  const prev = useCallback(() => setCurrent((c) => ((c - 1) + len) % len), [len]);
  const next = useCallback(() => setCurrent((c) => (c + 1) % len), [len]);

  const isApp = project.type === "app";

  return (
    <div className={`pj-card ${isApp ? "pj-card--app" : ""}`}>

      {/* ── Image / Frame area ── */}
      <div className="pj-card__img-wrap">

        {/* Browser frame */}
        {!isApp ? (
          <div className="pj-frame-bar">
            <span className="pj-dot pj-dot--red" />
            <span className="pj-dot pj-dot--yellow" />
            <span className="pj-dot pj-dot--green" />
            <div className="pj-frame-url" />
          </div>
        ) : (
          /* Phone frame top notch */
          <div className="pj-phone-bar">
            <div className="pj-phone-notch" />
          </div>
        )}

        {/* Image area */}
        <div className="pj-card__img-inner">
          <img
            src={project.images[current]}
            alt={`${project.title} screenshot ${current + 1}`}
            className="pj-card__img"
            draggable={false}
          />

          {/* Arrow buttons */}
          {len > 1 && (
            <>
              <button className="pj-arrow pj-arrow--left" onClick={prev} aria-label="Previous">&#8592;</button>
              <button className="pj-arrow pj-arrow--right" onClick={next} aria-label="Next">&#8594;</button>
            </>
          )}

          {/* Dots */}
          {len > 1 && (
            <div className="pj-img-dots">
              {project.images.map((_, i) => (
                <span
                  key={i}
                  className={`pj-img-dot ${i === current ? "pj-img-dot--active" : ""}`}
                  onClick={() => setCurrent(i)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Content ── */}
      <div className="pj-card__content">
        <div className="pj-card__header">
          <p className="pj-card__title">{project.title}</p>
          <span className={`pj-badge ${project.status === "Completed" ? "pj-badge--done" : "pj-badge--wip"}`}>
            {project.status}
          </span>
        </div>

        <p className="pj-card__desc">{project.description}</p>

        <div className="pj-card__tools">
          {project.tools.map((tool) => (
            <span key={tool} className="pj-tool">{tool}</span>
          ))}
        </div>

        <div className="pj-card__actions">
          {project.github && (
            project.github === "#" ? (
              <span className="pj-btn pj-btn--secondary pj-btn--disabled">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline", verticalAlign: "middle", marginRight: 5 }}>
                  <circle cx="6" cy="6" r="3" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="6" r="3" />
                  <path d="M6 9v6" />
                  <path d="M18 9a6 6 0 0 1-6 6H9" />
                </svg>
                Code
              </span>
            ) : (
              <a href={project.github} className="pj-btn pj-btn--secondary" target="_blank" rel="noreferrer">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ display: "inline", verticalAlign: "middle", marginRight: 5 }}>
                  <circle cx="6" cy="6" r="3" />
                  <circle cx="6" cy="18" r="3" />
                  <circle cx="18" cy="6" r="3" />
                  <path d="M6 9v6" />
                  <path d="M18 9a6 6 0 0 1-6 6H9" />
                </svg>
                Code
              </a>
            )
          )}
          {project.live && (
            <a href={project.live} className="pj-btn pj-btn--primary" target="_blank" rel="noreferrer">
              ↗ Live
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Main Projects Section ─────────────────────────────────────
export default function Projects() {
  const [activeTab, setActiveTab] = useState<ProjectType>("web");
  const [visible, setVisible] = useState(true);

  const filtered = PROJECTS.filter((p) => p.type === activeTab);

  const handleTab = (tab: ProjectType) => {
    if (tab === activeTab) return;
    setVisible(false);
    setTimeout(() => {
      setActiveTab(tab);
      setVisible(true);
    }, 200);
  };

  return (
    <section id="projects" className="pj-section">
      <p className="pj-eyebrow">05 // PROJECTS &lt;/&gt;</p>
      <div className="pj-header">
        <h2 className="pj-heading">Recent Projects</h2>
        <div className="pj-tabs">
          <button
            className={`pj-tab ${activeTab === "web" ? "pj-tab--active" : ""}`}
            onClick={() => handleTab("web")}
          >
            WEB
          </button>
          <button
            className={`pj-tab ${activeTab === "app" ? "pj-tab--active" : ""}`}
            onClick={() => handleTab("app")}
          >
            APP
          </button>
        </div>
      </div>

      <div className={`pj-grid ${visible ? "pj-grid--visible" : ""}`}>
        {filtered.map((project) => (
          <ProjectCard key={project.id} project={project} />
        ))}
      </div>
    </section>
  );
}