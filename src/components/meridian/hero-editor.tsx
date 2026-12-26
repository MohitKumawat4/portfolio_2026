"use client";

import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  Check,
  Image as ImageIcon,
  Layers,
  LoaderCircle,
  Moon,
  MoveHorizontal,
  RotateCcw,
  Sun,
  X,
  CircleSlash,
} from "lucide-react";
import {
  decodeScene,
  layers,
  lights,
  original,
  ranges,
  saveSettings,
  scenes,
  type Scene,
  type Settings,
} from "./hero-settings";

const pages = [
  ["Scenes", ImageIcon],
  ["Layers", Layers],
  ["Light", Sun],
] as const;
const lightIcons = [Sun, Moon, CircleSlash];

export type EditorProps = {
  settings: Settings;
  change: Dispatch<SetStateAction<Settings>>;
};

export function HeroEditor({
  settings,
  change,
  closeNav,
}: EditorProps & { closeNav: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const request = useRef(0);
  const [open, setOpen] = useState(false);
  const [side, setSide] = useState(false);
  const [page, setPage] = useState("Scenes");
  const [pending, setPending] = useState<Scene | null>(null);
  const [error, setError] = useState("");
  const [temporary, setTemporary] = useState(false);
  const edited = useRef(false);

  useEffect(() => {
    if (edited.current) {
      const saved = saveSettings(settings);
      if (!saved) queueMicrotask(() => setTemporary(true));
    }
  }, [settings]);

  useEffect(() => {
    if (!open) return;
    const close = () => panel.current?.hidePopover();
    window.addEventListener("scroll", close, { once: true });
    return () => window.removeEventListener("scroll", close);
  }, [open]);

  function finish() {
    panel.current?.hidePopover();
    trigger.current?.focus({ preventScroll: true });
  }

  function edit(changes: Partial<Settings>) {
    edited.current = true;
    change((current) => ({ ...current, ...changes }));
  }

  async function select(scene: Scene) {
    const id = ++request.current;
    setError("");
    setPending(scene);
    try {
      await decodeScene(scene);
      if (id === request.current) edit({ scene });
    } catch {
      if (id === request.current)
        setError("Unable to load " + scenes[scene] + ". Try again.");
    } finally {
      if (id === request.current) setPending(null);
    }
  }

  function slider(key: keyof typeof ranges) {
    const [name, min, max] = ranges[key];
    return (
      <label key={key} className="he-range">
        {name}
        <span>{settings[key]}%</span>
        <input
          type="range"
          aria-label={name}
          aria-valuetext={settings[key] + "%"}
          value={settings[key]}
          min={min}
          max={max}
          onChange={(e) => edit({ [key]: e.target.valueAsNumber })}
        />
      </label>
    );
  }

  return (
    <>
      <button
        type="button"
        className="he-trigger"
        ref={trigger}
        popoverTarget="hero-settings"
        aria-label="Customize hero"
        title="Customize hero"
        aria-expanded={open}
        aria-controls="hero-settings"
        onClick={closeNav}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="25"
          height="25"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeLinecap="round"
        >
          <circle cx="12" cy="12" r="10.1" />
          <circle cx="12" cy="7.2" r="1.55" fill="currentColor" stroke="none" />
          <path d="M6.9 9.8Q12 11.6 17.1 9.8M12 11v3m-2.6 4 2.6-4 2.6 4" />
        </svg>
      </button>
      <div
        id="hero-settings"
        ref={panel}
        className="he-panel"
        data-moved={side}
        popover="auto"
        role="dialog"
        aria-label="Hero settings"
        onToggle={(event) =>
          setOpen(event.currentTarget.matches(":popover-open"))
        }
        onWheel={(e) => e.stopPropagation()}
      >
        {open && (
          <>
            <div className="he-heading">
              <h2>Hero settings</h2>
              <button
                onClick={() => setSide(!side)}
                title="Move panel"
                aria-label="Move panel"
              >
                <MoveHorizontal size={18} />
              </button>
              <button
                onClick={finish}
                title="Close"
                aria-label="Close settings"
              >
                <X size={19} />
              </button>
            </div>
            <div
              className="he-pages"
              role="group"
              aria-label="Settings categories"
            >
              {pages.map(([name, Icon]) => (
                <button
                  key={name}
                  aria-pressed={page === name}
                  onClick={() => setPage(name)}
                >
                  <Icon size={15} />
                  {name}
                </button>
              ))}
            </div>
            <div key={page} className="he-controls">
              {page === "Scenes" && (
                <div className="he-scenes" role="group" aria-label="Background">
                  {(Object.keys(scenes) as Scene[]).map((scene) => (
                    <button
                      key={scene}
                      aria-pressed={settings.scene === scene}
                      aria-busy={pending === scene}
                      onClick={() => select(scene)}
                    >
                      <span
                        style={
                          scene === "plain"
                            ? undefined
                            : {
                                backgroundImage:
                                  "url(/meridian/hero/thumbs/" +
                                  scene +
                                  ".webp)",
                              }
                        }
                      >
                        {pending === scene ? (
                          <LoaderCircle size={18} />
                        ) : settings.scene === scene ? (
                          <Check size={18} />
                        ) : null}
                      </span>
                      {scenes[scene]}
                    </button>
                  ))}
                </div>
              )}
              {page === "Layers" && (
                <>
                  <div className="he-layers">
                    {(Object.keys(layers) as (keyof typeof layers)[]).map(
                      (key) => (
                        <button
                          key={key}
                          role="switch"
                          aria-checked={settings[key]}
                          onClick={() => edit({ [key]: !settings[key] })}
                        >
                          {layers[key]}
                          <span />
                        </button>
                      ),
                    )}
                  </div>
                  {settings.portrait && slider("size")}
                </>
              )}
              {page === "Light" && (
                <>
                  <div
                    className="he-lights"
                    role="group"
                    aria-label="Sky light"
                  >
                    {lights.map((light, i) => {
                      const Icon = lightIcons[i];
                      return (
                        <button
                          key={light}
                          aria-pressed={settings.light === light}
                          onClick={() => edit({ light })}
                        >
                          <Icon size={16} />
                          {light}
                        </button>
                      );
                    })}
                  </div>
                  {settings.light !== "Off" && slider("glow")}
                  {slider("fog")}
                  {slider("warmth")}
                  {slider("shade")}
                </>
              )}
            </div>
            <div role="status" className="he-message">
              {error || (temporary ? "Changes apply to this visit only." : "")}
            </div>
            <div className="he-footer">
              <button
                onClick={() => {
                  request.current++;
                  setError("");
                  setPending(null);
                  edit(original);
                }}
              >
                <RotateCcw size={15} />
                Reset
              </button>
              <button onClick={finish}>Done</button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
