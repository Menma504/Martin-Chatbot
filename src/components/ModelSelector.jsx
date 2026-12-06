import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { MODELS } from "../data/models.js";

export default function ModelSelector({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef(null);
  const selected = MODELS.find((model) => model.id === value) ?? MODELS[0];

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div className="model-picker" ref={rootRef}>
      <button className={`model-trigger ${selected.color}`} onClick={() => setOpen((current) => !current)} aria-haspopup="listbox" aria-expanded={open}>
        <span className="model-mark">{selected.mark}</span>
        <span className="model-name">{selected.name}</span>
        <ChevronDown size={13} />
      </button>
      {open && (
        <div className="model-menu" role="listbox" aria-label="Choose a model">
          <div className="model-menu-label">Choose a model</div>
          {MODELS.map((model) => (
            <button
              key={model.id}
              className={`model-option ${value === model.id ? "is-selected" : ""}`}
              onClick={() => { onChange(model.id); setOpen(false); }}
              role="option"
              aria-selected={value === model.id}
            >
              <span className={`model-mark ${model.color}`}>{model.mark}</span>
              <span className="model-option-copy"><strong>{model.name}</strong><small>{model.provider} · {model.supportsVision ? "Vision" : "Text only"}</small></span>
              {value === model.id && <Check size={15} />}
            </button>
          ))}
          <div className="model-menu-note">Models are ready for a future connection.</div>
        </div>
      )}
    </div>
  );
}
