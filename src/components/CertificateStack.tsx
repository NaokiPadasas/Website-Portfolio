import { useState, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import "./CertificateStack.css";

import ciscoCert from "../assets/certs/cisco.png";
import datascienceCert from "../assets/certs/datascience.png";
import udemyCert from "../assets/certs/udemy.png";
import simplilearn1Cert from "../assets/certs/simplilearn1.png";
import simplilearn2Cert from "../assets/certs/simplilearn2.png";

import ciscoPdf from "../assets/certs/Certificate 1.pdf";
import simplilearn1Pdf from "../assets/certs/Certificate 2.pdf";
import datasciencePdf from "../assets/certs/Certificate 3.pdf";
import simplilearn2Pdf from "../assets/certs/Certificate 4.pdf";
import udemyPdf from "../assets/certs/Certificate 5.pdf";

export type Certificate = {
  id: number;
  title: string;
  issuer: string;
  date: string;
  category: string;
  imageSrc?: string;
  href?: string;
};

type CertificateStackProps = {
  certificates?: Certificate[];
};

const DEFAULT_CERTS: Certificate[] = [
  {
    id: 1,
    title: "AI Fundamentals with IBM SkillsBuild",
    issuer: "Cisco NetAcad",
    date: "2024",
    category: "Networking",
    imageSrc: ciscoCert,
    href: ciscoPdf,
  },
  {
    id: 2,
    title: "SQL",
    issuer: "365 Data Science",
    date: "2024",
    category: "Data Science",
    imageSrc: datascienceCert,
    href: datasciencePdf,
  },
  {
    id: 3,
    title: "Web Development Bootcamp with HTML CSS PHP MySQL Wordpress",
    issuer: "Udemy",
    date: "2024",
    category: "Development",
    imageSrc: udemyCert,
    href: udemyPdf,
  },
  {
    id: 4,
    title: "Android App Development for Beginners",
    issuer: "Simplilearn",
    date: "2024",
    category: "Development",
    imageSrc: simplilearn2Cert,
    href: simplilearn2Pdf,
  },
  {
    id: 5,
    title: "Introduction to SQL",
    issuer: "Simplilearn",
    date: "2024",
    category: "Development",
    imageSrc: simplilearn1Cert,
    href: simplilearn1Pdf,
  },
];

const FAN_SLOTS = [-2, -1, 0, 1, 2];
const FAN_ROTATE = [-28, -14, 0, 14, 28];
const FAN_X = [-240, -120, 0, 120, 240];
const FAN_SCALE = [0.76, 0.87, 1, 0.87, 0.76];
const FAN_Z = [1, 2, 5, 2, 1];
const FAN_Y = [18, 8, 0, 8, 18];

function wrapIdx(i: number, len: number) {
  return ((i % len) + len) % len;
}

export default function CertificateStack({
  certificates = DEFAULT_CERTS,
}: CertificateStackProps) {
  const [active, setActive] = useState(0);
  const [modal, setModal] = useState<Certificate | null>(null);
  const [isHovered, setIsHovered] = useState(false);
  const len = certificates.length;

  const goTo = useCallback(
    (idx: number) => setActive(wrapIdx(idx, len)),
    [len]
  );

  // ── Auto-rotate ────────────────────────────────────────────
  useEffect(() => {
    if (isHovered) return;
    const interval = setInterval(() => {
      setActive((prev) => wrapIdx(prev + 1, len));
    }, 2500);
    return () => clearInterval(interval);
  }, [isHovered, len]);

  // ── Keyboard nav ───────────────────────────────────────────
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (modal) {
        if (e.key === "Escape") setModal(null);
        return;
      }
      if (e.key === "ArrowLeft") goTo(active - 1);
      if (e.key === "ArrowRight") goTo(active + 1);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [active, modal, goTo]);

  // ── Body scroll lock when modal open ──────────────────────
  useEffect(() => {
    document.body.style.overflow = modal ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [modal]);

  return (
    <section className="cs-section">
      <p className="cs-eyebrow">04 // CERTIFICATES &lt;/&gt;</p>
      <h2 className="cs-heading">My Certificates</h2>

      {/* ── Fan Stage ── */}
      <div
        className="cs-stage"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        <AnimatePresence initial={false}>
          {FAN_SLOTS.map((offset, slot) => {
            const idx = wrapIdx(active + offset, len);
            const cert = certificates[idx];
            const isActive = offset === 0;
            return (
              <motion.div
                key={cert.id}
                className={`cs-card ${isActive ? "cs-card--active" : ""}`}
                style={{ zIndex: FAN_Z[slot] }}
                animate={{
                  x: FAN_X[slot],
                  y: FAN_Y[slot],
                  rotate: FAN_ROTATE[slot],
                  scale: FAN_SCALE[slot],
                  opacity: 1,
                }}
                initial={{ opacity: 0, y: 40 }}
                transition={{ type: "spring", stiffness: 280, damping: 28 }}
                onClick={() => {
                  if (isActive) {
                    setModal(cert);
                  } else {
                    goTo(idx);
                  }
                }}
              >
                {cert.imageSrc ? (
                  <img
                    src={cert.imageSrc}
                    alt={cert.title}
                    className="cs-card__img"
                    draggable={false}
                  />
                ) : (
                  <div className="cs-card__placeholder">
                    <span className="cs-card__placeholder-icon">&lt;/&gt;</span>
                  </div>
                )}
                <div className="cs-card__overlay" />
                <div className="cs-card__info">
                  <span className="cs-card__issuer">{cert.issuer}</span>
                  <p className="cs-card__title">{cert.title}</p>
                </div>
                {isActive && <div className="cs-card__hint">Click to view</div>}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* ── Dots ── */}
      <div className="cs-dots">
        {certificates.map((cert, i) => (
          <button
            key={cert.id}
            className={`cs-dot ${i === active ? "cs-dot--active" : ""}`}
            onClick={() => goTo(i)}
            aria-label={`Go to ${cert.title}`}
          />
        ))}
      </div>

      {/* ── Modal ── */}
      <AnimatePresence>
        {modal && (
          <motion.div
            className="cs-modal-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={(e) => {
              if (e.target === e.currentTarget) setModal(null);
            }}
          >
            <motion.div
              className="cs-modal"
              initial={{ scale: 0.88, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.88, opacity: 0, y: 20 }}
              transition={{ type: "spring", stiffness: 300, damping: 28 }}
            >
              <button
                className="cs-modal__close"
                onClick={() => setModal(null)}
                aria-label="Close"
              >
                ✕
              </button>

              <div className="cs-modal__preview">
                {modal.imageSrc ? (
                  <img
                    src={modal.imageSrc}
                    alt={modal.title}
                    className="cs-modal__preview-img"
                  />
                ) : (
                  <div className="cs-modal__preview-placeholder">
                    <div className="cs-modal__preview-ring" />
                    <div className="cs-modal__preview-content">
                      <p className="cs-modal__preview-issuer">
                        {modal.issuer.toUpperCase()}
                      </p>
                      <p className="cs-modal__preview-title">{modal.title}</p>
                      <p className="cs-modal__preview-date">
                        Issued: {modal.date}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <div className="cs-modal__actions">
                <button
                  className="cs-modal__btn cs-modal__btn--secondary"
                  onClick={() => setModal(null)}
                >
                  Close
                </button>
                {modal.href ? (
                  <a
                    href={modal.href}
                    className="cs-modal__btn cs-modal__btn--primary"
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Full Certificate
                  </a>
                ) : (
                  <button
                    className="cs-modal__btn cs-modal__btn--primary"
                    disabled
                  >
                    No Link Available
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}