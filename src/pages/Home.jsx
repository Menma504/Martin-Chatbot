import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, MessageSquarePlus, Sparkles } from "lucide-react";
import Message from "../components/Message.jsx";
import MessageInput from "../components/MessageInput.jsx";
import SettingsModal from "../components/SettingsModal.jsx";
import Sidebar from "../components/Sidebar.jsx";
import WelcomeScreen from "../components/WelcomeScreen.jsx";
import ChristmasDecorations from "../components/ChristmasDecorations.jsx";
import { DEFAULT_MODEL, MODELS } from "../data/models.js";
import { useConversations } from "../hooks/useConversations.js";
import { getMockResponse } from "../utils/mockResponse.js";
import {
  MAX_IMAGE_BYTES_PER_REQUEST,
  MAX_IMAGES_PER_REQUEST,
} from "../utils/imageValidation.js";
import {
  checkOpenRouterConnection,
  createOpenRouterResponse,
  OPENROUTER_API_ENABLED,
  OPENROUTER_CONFIGURED,
} from "../services/openRouter.js";

const SETTINGS_KEY = "nexus-ai-settings";

function readSettings() {
  try {
    const saved = window.localStorage.getItem(SETTINGS_KEY);
    const parsed = saved ? JSON.parse(saved) : {};
    return {
      theme: ["dark", "light", "system"].includes(parsed.theme) ? parsed.theme : "dark",
      model: MODELS.some((model) => model.id === parsed.model) ? parsed.model : DEFAULT_MODEL,
      enterToSend: parsed.enterToSend !== false,
    };
  } catch (error) {
    console.error("Could not read settings:", error);
    return { theme: "dark", model: DEFAULT_MODEL, enterToSend: true };
  }
}

export default function Home() {
  const {
    conversations,
    imagesReady,
    activeId,
    setActiveId,
    activeConversation,
    createConversation,
    updateConversation,
    deleteConversation,
    clearConversations,
  } = useConversations();
  const [settings, setSettings] = useState(readSettings);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [generating, setGenerating] = useState({});
  const [apiStatus, setApiStatus] = useState(
    OPENROUTER_CONFIGURED ? "configured" : OPENROUTER_API_ENABLED ? "backend" : "missing",
  );
  const [checkingApi, setCheckingApi] = useState(false);
  const generationJobs = useRef(new Map());
  const scrollRef = useRef(null);
  const messages = activeConversation?.messages ?? [];
  const isGenerating = Boolean(activeId && generating[activeId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.error("Could not save settings:", error);
    }
  }, [settings]);

  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
    const applyTheme = () => {
      root.dataset.theme = settings.theme === "system" ? (mediaQuery.matches ? "light" : "dark") : settings.theme;
    };
    applyTheme();
    if (settings.theme === "system") {
      mediaQuery.addEventListener("change", applyTheme);
      return () => mediaQuery.removeEventListener("change", applyTheme);
    }
    return undefined;
  }, [settings.theme]);

  useEffect(() => {
    const container = scrollRef.current;
    if (container) container.scrollTo({ top: container.scrollHeight, behavior: "auto" });
  }, [activeId, messages.length, messages[messages.length - 1]?.content]);

  useEffect(() => () => {
    generationJobs.current.forEach((job) => {
      job.controller.abort();
      if (job.timer) window.clearInterval(job.timer);
    });
    generationJobs.current.clear();
  }, []);

  const stopGeneration = useCallback((conversationId) => {
    const job = generationJobs.current.get(conversationId);
    if (job) {
      job.controller.abort();
      if (job.timer) window.clearInterval(job.timer);
    }
    generationJobs.current.delete(conversationId);
    setGenerating((current) => ({ ...current, [conversationId]: false }));
    updateConversation(conversationId, (conversation) => ({
      messages: conversation.messages
        .map((message) => message.isStreaming ? { ...message, isStreaming: false } : message)
        .filter((message) => !(message.role === "assistant" && !message.content)),
    }));
  }, [updateConversation]);

  const startGeneration = useCallback((conversationId, requestMessages, modelId, assistantId) => {
    const existingJob = generationJobs.current.get(conversationId);
    if (existingJob) {
      existingJob.controller.abort();
      if (existingJob.timer) window.clearInterval(existingJob.timer);
    }
    const job = { controller: new AbortController(), timer: null };
    generationJobs.current.set(conversationId, job);
    const model = MODELS.find((item) => item.id === modelId) ?? MODELS[0];

    updateConversation(conversationId, (conversation) => ({
      messages: [...conversation.messages, {
        id: assistantId,
        role: "assistant",
        content: "",
        createdAt: new Date().toISOString(),
        isStreaming: true,
      }],
    }));
    setGenerating((current) => ({ ...current, [conversationId]: true }));

    const generateResponse = async () => {
      try {
        const prompt = requestMessages[requestMessages.length - 1]?.content ?? "";
        const hasImages = requestMessages.some((message) =>
          message.attachments?.some((attachment) => attachment.kind === "image"),
        );
        let response;
        if (OPENROUTER_API_ENABLED) {
          response = await createOpenRouterResponse(model, requestMessages, job.controller.signal);
        } else if (hasImages) {
          throw new Error("Image understanding needs a configured OpenRouter API key. Add it to .env and restart the dev server.");
        } else {
          response = getMockResponse(prompt, model.name);
        }
        if (job.controller.signal.aborted) return;

        let cursor = 0;
        const chunkSize = Math.max(2, Math.ceil(response.length / 95));
        const timer = window.setInterval(() => {
          cursor = Math.min(response.length, cursor + chunkSize);
          const content = response.slice(0, cursor);
          const done = cursor >= response.length;
          updateConversation(conversationId, (conversation) => ({
            messages: conversation.messages.map((message) =>
              message.id === assistantId ? { ...message, content, isStreaming: !done } : message,
            ),
          }));
          if (done) {
            window.clearInterval(timer);
            if (generationJobs.current.get(conversationId) === job) {
              generationJobs.current.delete(conversationId);
              setGenerating((current) => ({ ...current, [conversationId]: false }));
            }
          }
        }, 22);
        job.timer = timer;
      } catch (error) {
        if (job.controller.signal.aborted) return;
        generationJobs.current.delete(conversationId);
        setGenerating((current) => ({ ...current, [conversationId]: false }));
        updateConversation(conversationId, (conversation) => ({
          messages: conversation.messages.map((message) =>
            message.id === assistantId
              ? { ...message, content: `**Unable to generate a response.** ${error.message}`, isStreaming: false }
              : message,
          ),
        }));
      }
    };

    void generateResponse();
  }, [updateConversation]);

  const sendMessage = (content, attachments = []) => {
    const conversationId = activeId ?? createConversation();
    const previousMessages = activeConversation?.id === conversationId ? activeConversation.messages : [];
    const existingImages = previousMessages.flatMap((message) =>
      (message.attachments ?? []).filter((attachment) => attachment.kind === "image"),
    );
    const imageCount = existingImages.length + attachments.length;
    if (imageCount > MAX_IMAGES_PER_REQUEST) {
      throw new Error(`This conversation can contain up to ${MAX_IMAGES_PER_REQUEST} images. Start a new chat to attach more.`);
    }
    const totalImageBytes = existingImages.reduce((total, image) => total + image.size, 0) +
      attachments.reduce((total, image) => total + image.size, 0);
    if (totalImageBytes > MAX_IMAGE_BYTES_PER_REQUEST) {
      throw new Error("Images in this conversation exceed the 20 MB limit. Start a new chat with fewer or smaller images.");
    }

    const messageContent = content.trim() || (attachments.length ? "Please analyze the attached image(s)." : "");
    const userMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content: messageContent,
      attachments,
      createdAt: new Date().toISOString(),
    };
    updateConversation(conversationId, (conversation) => ({
      title: conversation.messages.length === 0
        ? (messageContent || "New conversation").slice(0, 40)
        : conversation.title,
      messages: [...conversation.messages, userMessage],
    }));
    const requestMessages = [
      ...previousMessages.map(({ role, content: previousContent, attachments: previousAttachments }) => ({
        role,
        content: previousContent,
        attachments: previousAttachments ?? [],
      })),
      { role: "user", content: messageContent, attachments },
    ];
    startGeneration(conversationId, requestMessages, settings.model, crypto.randomUUID());
  };

  const regenerate = (messageId) => {
    if (!activeConversation || isGenerating) return;
    const assistantIndex = messages.findIndex((message) => message.id === messageId);
    if (assistantIndex < 0) return;
    const previousUserMessage = [...messages.slice(0, assistantIndex)].reverse().find((message) => message.role === "user");
    if (!previousUserMessage) return;
    const requestMessages = messages
      .slice(0, assistantIndex)
      .map(({ role, content }) => ({ role, content }));
    updateConversation(activeConversation.id, (conversation) => ({
      messages: conversation.messages.slice(0, assistantIndex),
    }));
    startGeneration(activeConversation.id, requestMessages, settings.model, crypto.randomUUID());
  };

  const updateFeedback = (messageId, feedback) => {
    if (!activeId) return;
    updateConversation(activeId, (conversation) => ({
      messages: conversation.messages.map((message) => message.id === messageId ? { ...message, feedback } : message),
    }));
  };

  const handleDelete = (conversationId) => {
    const job = generationJobs.current.get(conversationId);
    if (job) {
      job.controller.abort();
      if (job.timer) window.clearInterval(job.timer);
    }
    generationJobs.current.delete(conversationId);
    setGenerating((current) => ({ ...current, [conversationId]: false }));
    deleteConversation(conversationId);
  };

  const handleClearHistory = () => {
    if (!conversations.length || !window.confirm("Clear all conversations? This can't be undone.")) return;
    generationJobs.current.forEach((job) => {
      job.controller.abort();
      if (job.timer) window.clearInterval(job.timer);
    });
    generationJobs.current.clear();
    setGenerating({});
    clearConversations();
    setSettingsOpen(false);
  };

  const handleSettingChange = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const handleCheckConnection = async () => {
    setCheckingApi(true);
    setApiStatus("checking");
    try {
      await checkOpenRouterConnection();
      setApiStatus("connected");
    } catch (error) {
      console.error("OpenRouter connection check failed:", error.message);
      setApiStatus("error");
    } finally {
      setCheckingApi(false);
    }
  };

  const handleNewChat = () => {
    createConversation();
  };

  return (
    <div className="app-shell">
      <Sidebar
        conversations={conversations}
        activeId={activeId}
        onSelect={setActiveId}
        onNewChat={handleNewChat}
        onDelete={handleDelete}
        onOpenSettings={() => setSettingsOpen(true)}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed((current) => !current)}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />
      <main className="main-panel">
        <ChristmasDecorations />
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu-button" onClick={() => setMobileSidebarOpen(true)} aria-label="Open navigation"><Menu size={19} /></button>
            <div className="topbar-title">{activeConversation ? activeConversation.title : <><span className="topbar-eyebrow">YOUR THINKING SPACE</span><strong>Martin</strong></>}</div>
          </div>
          <div className="topbar-right">
            <div className={`demo-indicator${OPENROUTER_API_ENABLED ? " api-ready" : ""}`}><span />{OPENROUTER_CONFIGURED ? "OPENROUTER · CONFIGURED" : OPENROUTER_API_ENABLED ? "OPENROUTER · API MODE" : "MOCK RESPONSES"}</div>
            <button className="icon-button topbar-new-chat" onClick={handleNewChat} title="New chat" aria-label="New chat"><MessageSquarePlus size={17} /></button>
          </div>
        </header>

        <div className="chat-scroll-area" ref={scrollRef}>
          {messages.length === 0 ? (
            <WelcomeScreen onPrompt={(prompt) => sendMessage(prompt)} />
          ) : (
            <section className="message-list" aria-label={`Conversation: ${activeConversation.title}`}>
              <div className="conversation-date"><span /> A little more clarity starts here <span /></div>
              {messages.map((message, index) => (
                <Message
                  key={message.id}
                  message={message}
                  isLastAssistant={message.role === "assistant" && index === messages.length - 1 && !isGenerating}
                  onRegenerate={regenerate}
                  onFeedback={updateFeedback}
                />
              ))}
            </section>
          )}
        </div>

        <footer className="composer-area">
          <div className="composer-wrap">
            <MessageInput
              key={activeId ?? "welcome"}
              onSend={sendMessage}
              model={settings.model}
              onModelChange={(model) => handleSettingChange("model", model)}
              isGenerating={isGenerating}
              onStop={() => activeId && stopGeneration(activeId)}
              enterToSend={settings.enterToSend}
              ready={imagesReady}
            />
            <div className="composer-disclaimer"><Sparkles size={12} /> Martin can make mistakes. Trust your judgment, too.</div>
          </div>
        </footer>
      </main>
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={handleSettingChange}
        onClearHistory={handleClearHistory}
        apiStatus={apiStatus}
        checkingApi={checkingApi}
        onCheckConnection={handleCheckConnection}
      />
    </div>
  );
}
