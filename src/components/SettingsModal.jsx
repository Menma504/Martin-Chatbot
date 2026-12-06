import { useEffect } from "react";
import { AlertCircle, Check, CircleCheck, Info, LoaderCircle, Monitor, Moon, RefreshCw, ShieldCheck, Sun, Trash2, X } from "lucide-react";
import { MODELS } from "../data/models.js";
import { OPENROUTER_API_ENABLED, OPENROUTER_CONFIGURED } from "../services/openRouter.js";

export default function SettingsModal({
  open,
  onClose,
  settings,
  onChange,
  onClearHistory,
  apiStatus,
  checkingApi,
  onCheckConnection,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-heading">
        <header className="settings-header">
          <div><span className="settings-kicker">MAKE IT YOURS</span><h2 id="settings-heading">Settings</h2></div>
          <button className="icon-button modal-close" onClick={onClose} aria-label="Close settings"><X size={18} /></button>
        </header>
        <div className="settings-body">
          <section className="settings-section">
            <div className="settings-section-title"><span className="settings-section-icon"><Sun size={16} /></span><div><h3>Appearance</h3><p>Choose how Martin looks on this device.</p></div></div>
            <div className="appearance-options">
              {[["dark", "Dark", Moon], ["light", "Light", Sun], ["system", "System", Monitor]].map(([theme, label, Icon]) => (
                <button key={theme} className={`appearance-option${settings.theme === theme ? " is-selected" : ""}`} onClick={() => onChange("theme", theme)}>
                  <Icon size={16} /><span>{label}</span>{settings.theme === theme && <Check size={14} />}
                </button>
              ))}
            </div>
          </section>
          <section className="settings-section">
            <div className="settings-section-title"><span className="settings-section-icon model-settings-icon">✦</span><div><h3>Default model</h3><p>Used when you start a new conversation.</p></div></div>
            <select className="settings-select" value={settings.model} onChange={(event) => onChange("model", event.target.value)} aria-label="Default model">
              {MODELS.map((model) => <option value={model.id} key={model.id}>{model.name} · {model.provider}{model.supportsVision ? " · Vision" : " · Text only"}</option>)}
            </select>
          </section>
          <section className="settings-section">
            <div className="settings-section-title"><span className="settings-section-icon"><ShieldCheck size={16} /></span><div><h3>OpenRouter connection</h3><p>Check that your API key is configured and working.</p></div></div>
            <div className={`api-connection-status status-${apiStatus}`} role="status" aria-live="polite">
              {apiStatus === "checking" ? <LoaderCircle size={14} className="status-spinner" /> :
                apiStatus === "connected" ? <CircleCheck size={14} /> :
                  apiStatus === "error" ? <AlertCircle size={14} /> : <span className="connection-dot" />}
              <span>
                {apiStatus === "checking" ? "Checking connection..." :
                  apiStatus === "connected" ? "Connected — OpenRouter is responding." :
                    apiStatus === "error" ? "Connection failed. Check your .env key and account." :
                      OPENROUTER_CONFIGURED ? "Key found — connection not checked yet." :
                        OPENROUTER_API_ENABLED ? "API mode enabled — check the deployment backend." : "No key configured."}
              </span>
            </div>
            <button className="check-connection-button" onClick={onCheckConnection} disabled={checkingApi || !OPENROUTER_API_ENABLED}>
              {checkingApi ? <LoaderCircle size={14} className="status-spinner" /> : <RefreshCw size={13} />}
              {checkingApi ? "Checking..." : "Check connection"}
            </button>
            <p className="connection-security-note">{OPENROUTER_CONFIGURED ? "Your key stays on the local dev server and is not included in browser code." : "Production requests use /api/openrouter. Keep the API key in a secure backend, never in the browser."}</p>
          </section>
          <section className="settings-section">
            <div className="settings-section-title"><span className="settings-section-icon"><Monitor size={16} /></span><div><h3>Chat preferences</h3><p>Fine-tune how you compose messages.</p></div></div>
            <label className="preference-toggle"><span><strong>Enter to send</strong><small>Use Shift + Enter for a new line.</small></span><input type="checkbox" checked={settings.enterToSend} onChange={(event) => onChange("enterToSend", event.target.checked)} /><span className="toggle-track" /></label>
          </section>
          <section className="settings-section danger-section">
            <div className="settings-section-title"><span className="settings-section-icon danger-icon"><Trash2 size={16} /></span><div><h3>Conversation history</h3><p>Remove all conversations saved on this device.</p></div></div>
            <button className="clear-history-button" onClick={onClearHistory}>Clear conversation history <Trash2 size={14} /></button>
          </section>
          <section className="settings-section about-section">
            <div className="about-brand"><div className="brand-mark small"><span>M</span><i /></div><div><strong>Martin</strong><span>Your space for curious minds.</span></div><span className="version-badge">BETA</span></div>
            <div className="about-info"><Info size={14} /><p>{OPENROUTER_CONFIGURED ? "Messages are sent to OpenRouter from the local dev server using your selected model." : OPENROUTER_API_ENABLED ? "Production messages are sent to the configured /api/openrouter backend using your selected model." : "Responses are simulated until an OpenRouter API key is configured in .env."}</p></div>
          </section>
        </div>
      </section>
    </div>
  );
}
