import { Sparkles } from "lucide-react";
import {
  FaDroplet,
  FaPersonRunning,
  FaBookOpen,
  FaDumbbell,
  FaPenNib,
  FaBullseye,
} from "react-icons/fa6";
import { GiMeditation } from "react-icons/gi";
import { useTheme } from "../context/ThemeContext.jsx";

const HABITS = [
  { Icon: FaDroplet,       color: "#0ea5e9", orbit: "outer",  delay: 0,   reverse: false },
  { Icon: FaPersonRunning, color: "#ef4444", orbit: "outer",  delay: -10, reverse: false },
  { Icon: FaBookOpen,      color: "#6366f1", orbit: "outer",  delay: -20, reverse: false },
  { Icon: GiMeditation,   color: "#8b5cf6", orbit: "middle", delay: -4,  reverse: true  },
  { Icon: FaDumbbell,     color: "#f59e0b", orbit: "middle", delay: -16, reverse: true  },
  { Icon: FaPenNib,   color: "#ec4899", orbit: "inner", delay: -2,  reverse: false },
  { Icon: FaBullseye, color: "#10b981", orbit: "inner", delay: -10, reverse: false },
];

// Canvas is always 460×460 px internally.
// Orbit diameters are fractions of that canvas.
const CANVAS = 460;
const ORBITS = {
  outer:  { diam: CANVAS,        duration: 32, planet: 52 },
  middle: { diam: CANVAS * 0.64, duration: 24, planet: 46 },
  inner:  { diam: CANVAS * 0.28, duration: 18, planet: 40 },
};

const STARS = Array.from({ length: 14 }, () => ({
  top:   `${Math.round(Math.random() * 90)}%`,
  left:  `${Math.round(Math.random() * 90)}%`,
  size:  2 + Math.round(Math.random() * 3),
  delay: -(Math.random() * 3),
}));

// Wrapper sizes per breakpoint (must match the CSS below)
const SIZES = { mobile: 260, sm: 320, lg: 460 };

export default function OrbitingHabits() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const sunGradient = isDark
    ? "radial-gradient(circle at 30% 25%, rgba(253,224,71,0.4), rgba(251,191,36,0.24) 60%, rgba(217,119,6,0.2))"
    : "radial-gradient(circle at 30% 25%, #ffffff, #fef3c7 45%, #fde68a 100%)";
  const sunShadow = isDark
    ? "inset 0 1px 0 rgba(255,255,255,0.35), 0 6px 24px rgba(251,191,36,0.3)"
    : "inset 0 1px 0 rgba(255,255,255,0.9), 0 8px 24px rgba(217,119,6,0.22), 0 2px 6px rgba(217,119,6,0.14)";
  const sunBorder = isDark ? "1px solid rgba(255,255,255,0.2)" : "1px solid rgba(255,255,255,0.8)";
  const sunColor  = isDark ? "#fde68a" : "#b45309";
  const haloBg    = isDark
    ? "radial-gradient(circle, rgba(251,191,36,0.24), transparent 70%)"
    : "radial-gradient(circle, rgba(251,191,36,0.22), transparent 70%)";

  return (
    <>
      {/*
        Strategy: the inner canvas is always CANVAS×CANVAS px so every proportion
        (orbit rings, badge sizes, sun) stays perfect. A square outer wrapper
        reserves the right amount of layout space. A CSS class drives the scale
        at each breakpoint — the class is defined below via a <style> tag that
        Tailwind won't purge because it's not in JSX class strings.
      */}
      <style>{`
        .orbit-wrapper          { width: ${SIZES.mobile}px; height: ${SIZES.mobile}px; }
        .orbit-canvas           { transform: translate(-50%,-50%) scale(${SIZES.mobile / CANVAS}); }
        @media (min-width:640px) {
          .orbit-wrapper        { width: ${SIZES.sm}px; height: ${SIZES.sm}px; }
          .orbit-canvas         { transform: translate(-50%,-50%) scale(${SIZES.sm / CANVAS}); }
        }
        @media (min-width:1024px) {
          .orbit-wrapper        { width: ${SIZES.lg}px; height: ${SIZES.lg}px; }
          .orbit-canvas         { transform: translate(-50%,-50%) scale(1); }
        }
      `}</style>

      {/* Square wrapper — takes layout space at the scaled size */}
      <div className="orbit-wrapper relative flex-shrink-0 mx-auto">

        {/* Fixed 460×460 canvas — scaled down to fit wrapper */}
        <div
          className="orbit-canvas"
          style={{
            position: "absolute",
            width:  CANVAS,
            height: CANVAS,
            top:  "50%",
            left: "50%",
            transformOrigin: "center center",
          }}
        >
          {/* twinkling stars */}
          {STARS.map((s, i) => (
            <span
              key={i}
              className="absolute rounded-full bg-amber-400/70 dark:bg-amber-200/70"
              style={{
                top: s.top, left: s.left,
                width: s.size, height: s.size,
                animation: `twinkle ${2.5 + (i % 3)}s ease-in-out ${s.delay}s infinite`,
              }}
            />
          ))}

          {/* orbit rings — explicit square size + centered so they're always circles */}
          {Object.entries(ORBITS).map(([k, o]) => (
            <div
              key={k}
              className="absolute rounded-full border border-dashed border-[var(--surface-border)] dark:border-white/10"
              style={{
                width:     o.diam,
                height:    o.diam,
                top:       "50%",
                left:      "50%",
                transform: "translate(-50%, -50%)",
              }}
            />
          ))}

          {/* pulsing halo behind sun */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: CANVAS * 0.34, height: CANVAS * 0.34,
              background: haloBg,
              animation: "pulse-ring 4.5s ease-in-out infinite",
            }}
          />

          {/* central sun */}
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full flex items-center justify-center backdrop-blur-xl"
            style={{
              width: CANVAS * 0.20, height: CANVAS * 0.20,
              background: sunGradient,
              boxShadow: sunShadow,
              border: sunBorder,
              color: sunColor,
            }}
          >
            <Sparkles style={{ width: "50%", height: "50%" }} strokeWidth={1.5} />
          </div>

          {/* orbiting habits */}
          {HABITS.map((h, i) => {
            const o = ORBITS[h.orbit];
            const Icon = h.Icon;
            return (
              <div
                key={i}
                style={{
                  // Carrier: square, centered in canvas, spins
                  position:     "absolute",
                  width:        o.diam,
                  height:       o.diam,
                  top:          "50%",
                  left:         "50%",
                  borderRadius: "50%",
                  transform:    "translate(-50%, -50%)",
                  animation:    `${h.reverse ? "orbit-reverse" : "orbit"} ${o.duration}s linear ${h.delay}s infinite`,
                }}
              >
                {/* Badge at top of carrier — counter-spins to stay upright */}
                <div
                  className="absolute rounded-2xl flex items-center justify-center backdrop-blur-md glass-strong"
                  style={{
                    width:       o.planet,
                    height:      o.planet,
                    top:         0,
                    left:        "50%",
                    transform:   "translate(-50%, -50%)",
                    background:  `${h.color}33`,
                    borderColor: `${h.color}55`,
                    boxShadow:   `0 8px 28px ${h.color}55, 0 0 0 1px ${h.color}33`,
                    color:       h.color,
                    animation:   `${h.reverse ? "orbit" : "orbit-reverse"} ${o.duration}s linear ${h.delay}s infinite`,
                  }}
                >
                  <Icon size={o.planet * 0.45} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
