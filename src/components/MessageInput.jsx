import { useEffect, useRef, useState } from "react";
import { ArrowUp, Paperclip, Square } from "lucide-react";
import ModelSelector from "./ModelSelector.jsx";
import {
  MAX_IMAGE_BYTES_PER_MESSAGE,
  MAX_IMAGES_PER_MESSAGE,
  prepareImageFile,
} from "../utils/imageValidation.js";
import { deleteStoredImages, saveStoredImages } from "../utils/imageStorage.js";

export default function MessageInput({ onSend, model, onModelChange, isGenerating, onStop, enterToSend, ready = true }) {
  const [value, setValue] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [uploadError, setUploadError] = useState("");
  const [validatingFiles, setValidatingFiles] = useState(false);
  const [sending, setSending] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const canSend = value.trim().length > 0 || attachments.length > 0;

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [value]);

  const submit = async (event) => {
    event.preventDefault();
    if (isGenerating) {
      onStop();
      return;
    }
    if (!canSend || sending || validatingFiles || !ready) return;
    setSending(true);
    setUploadError("");
    try {
      await onSend(value.trim(), attachments);
      setValue("");
      setAttachments([]);
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    } catch (error) {
      setUploadError(error.message);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey && enterToSend) {
      event.preventDefault();
      if (canSend && !isGenerating) submit(event);
    }
  };

  const handleFiles = async (event) => {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (selected.length === 0) return;

    setValidatingFiles(true);
    setUploadError("");
    try {
      if (attachments.length + selected.length > MAX_IMAGES_PER_MESSAGE) {
        throw new Error(`Attach up to ${MAX_IMAGES_PER_MESSAGE} images per message.`);
      }

      const currentSize = attachments.reduce((total, file) => total + file.size, 0);
      const selectedSize = selected.reduce((total, file) => total + file.size, 0);
      if (currentSize + selectedSize > MAX_IMAGE_BYTES_PER_MESSAGE) {
        throw new Error("Images in one message must total 12 MB or less.");
      }

      const prepared = [];
      for (const file of selected) prepared.push(await prepareImageFile(file));
      await saveStoredImages(prepared);
      setAttachments((current) => [...current, ...prepared]);
    } catch (error) {
      setUploadError(error.message);
    } finally {
      setValidatingFiles(false);
    }
  };

  const removeAttachment = async (id) => {
    setAttachments((current) => current.filter((file) => file.id !== id));
    setUploadError("");
    try {
      await deleteStoredImages([id]);
    } catch (error) {
      console.error("Could not remove the image attachment:", error);
    }
  };

  return (
    <form className="composer" onSubmit={submit}>
      {attachments.length > 0 && (
        <div className="attachment-list">
          {attachments.map((file) => (
            <div className="image-attachment-preview" key={file.id}>
              <img src={file.dataUrl} alt={`Preview of ${file.name}`} />
              <span title={file.name}>{file.name}</span>
              <button type="button" onClick={() => removeAttachment(file.id)} disabled={validatingFiles || sending} aria-label={`Remove ${file.name}`}>×</button>
            </div>
          ))}
        </div>
      )}
      {uploadError && <p className="attachment-error" role="alert">{uploadError}</p>}
      <textarea
        ref={textareaRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Message Martin..."
        rows={1}
        aria-label="Message Martin"
      />
      <div className="composer-toolbar">
        <div className="composer-tools">
          <input ref={fileInputRef} className="visually-hidden" type="file" accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" multiple onChange={handleFiles} />
          <button type="button" className="attach-button" onClick={() => fileInputRef.current?.click()} title="Attach PNG, JPG, or WEBP images" aria-label="Attach images" disabled={validatingFiles || sending}><Paperclip size={16} /></button>
          <span className="toolbar-divider" />
          <ModelSelector value={model} onChange={onModelChange} />
        </div>
        <div className="composer-send-group">
          <span className="composer-hint">{enterToSend ? <><kbd>↵</kbd> send <span>·</span> <kbd>⇧ ↵</kbd> new line</> : <><kbd>⇧ ↵</kbd> new line</>}</span>
          <button type="submit" className={`send-button${isGenerating ? " is-stopping" : ""}`} disabled={!isGenerating && (!canSend || validatingFiles || sending || !ready)} aria-label={isGenerating ? "Stop generating" : "Send message"} title={isGenerating ? "Stop generating" : "Send message"}>
            {isGenerating ? <Square size={13} fill="currentColor" /> : <ArrowUp size={18} strokeWidth={2.2} />}
          </button>
        </div>
      </div>
    </form>
  );
}
