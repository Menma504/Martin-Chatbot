import { useCallback, useEffect, useState } from "react";
import { deleteStoredImages, loadStoredImages } from "../utils/imageStorage.js";

const STORAGE_KEY = "nexus-ai-conversations";

function readConversations() {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const parsed = saved ? JSON.parse(saved) : [];
    return Array.isArray(parsed)
      ? parsed.map((conversation) => ({
          ...conversation,
          messages: Array.isArray(conversation.messages)
            ? conversation.messages
                .filter((message) => !(message.role === "assistant" && message.isStreaming && !message.content))
                .map((message) => message.isStreaming ? { ...message, isStreaming: false } : message)
            : [],
        }))
      : [];
  } catch (error) {
    console.error("Could not read saved conversations:", error);
    return [];
  }
}

function getImageIds(conversations) {
  return conversations.flatMap((conversation) =>
    conversation.messages.flatMap((message) =>
      (message.attachments ?? [])
        .filter((attachment) => attachment.kind === "image" && attachment.id)
        .map((attachment) => attachment.id),
    ),
  );
}

function withoutImageData(conversations) {
  return conversations.map((conversation) => ({
    ...conversation,
    messages: conversation.messages.map((message) => ({
      ...message,
      attachments: message.attachments?.map(({ dataUrl, ...attachment }) => attachment),
    })),
  }));
}

export function useConversations() {
  const [conversations, setConversations] = useState(readConversations);
  const [activeId, setActiveId] = useState(null);
  const [imagesReady, setImagesReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const ids = getImageIds(conversations);

    if (ids.length === 0) {
      setImagesReady(true);
      return () => { cancelled = true; };
    }

    loadStoredImages(ids)
      .then((images) => {
        if (cancelled) return;
        setConversations((current) => current.map((conversation) => ({
          ...conversation,
          messages: conversation.messages.map((message) => ({
            ...message,
            attachments: message.attachments?.map((attachment) =>
              images.has(attachment.id) ? { ...attachment, dataUrl: images.get(attachment.id) } : attachment,
            ),
          })),
        })));
      })
      .catch((error) => console.error("Could not restore saved images:", error))
      .finally(() => {
        if (!cancelled) setImagesReady(true);
      });

    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(withoutImageData(conversations)));
    } catch (error) {
      console.error("Could not save conversations:", error);
    }
  }, [conversations]);

  const createConversation = useCallback(() => {
    const conversation = {
      id: crypto.randomUUID(),
      title: "New conversation",
      updatedAt: new Date().toISOString(),
      messages: [],
    };
    setConversations((current) => [conversation, ...current]);
    setActiveId(conversation.id);
    return conversation.id;
  }, []);

  const updateConversation = useCallback((id, update) => {
    setConversations((current) =>
      current.map((conversation) =>
        conversation.id === id
          ? {
              ...conversation,
              ...(typeof update === "function" ? update(conversation) : update),
              updatedAt: new Date().toISOString(),
            }
          : conversation,
      ),
    );
  }, []);

  const deleteConversation = useCallback((id) => {
    const conversation = conversations.find((item) => item.id === id);
    if (conversation) {
      deleteStoredImages(getImageIds([conversation])).catch((error) => {
        console.error("Could not remove images from the deleted conversation:", error);
      });
    }
    setConversations((current) => current.filter((conversation) => conversation.id !== id));
    setActiveId((current) => (current === id ? null : current));
  }, [conversations]);

  const clearConversations = useCallback(() => {
    deleteStoredImages(getImageIds(conversations)).catch((error) => {
      console.error("Could not remove saved conversation images:", error);
    });
    setConversations([]);
    setActiveId(null);
  }, [conversations]);

  const activeConversation = conversations.find((conversation) => conversation.id === activeId) ?? null;

  return {
    conversations,
    imagesReady,
    activeId,
    setActiveId,
    activeConversation,
    createConversation,
    updateConversation,
    deleteConversation,
    clearConversations,
  };
}
