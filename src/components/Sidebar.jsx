import { useEffect, useMemo, useRef, useState } from "react";
import {
  Bot,
  ChevronDown,
  ChevronsLeft,
  ChevronsRight,
  Clock3,
  MessageSquarePlus,
  MoreHorizontal,
  Search,
  Settings2,
  Trash2,
  X,
} from "lucide-react";
import { groupConversations } from "../utils/formatDate.js";

export default function Sidebar({
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onDelete,
  onOpenSettings,
  collapsed,
  onToggleCollapsed,
  mobileOpen,
  onCloseMobile,
}) {
  const [query, setQuery] = useState("");
  const [menuId, setMenuId] = useState(null);
  const searchRef = useRef(null);
  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return term
      ? conversations.filter((conversation) =>
          conversation.title.toLowerCase().includes(term) ||
          conversation.messages.some((message) => message.content.toLowerCase().includes(term)),
        )
      : conversations;
  }, [conversations, query]);
  const groups = groupConversations(filtered);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onNewChat();
        onCloseMobile();
      } else if (event.key === "/" && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) {
        event.preventDefault();
        if (collapsed) onToggleCollapsed();
        window.setTimeout(() => searchRef.current?.focus(), 0);
      }
    };
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, [collapsed, onCloseMobile, onNewChat, onToggleCollapsed]);

  const selectConversation = (id) => {
    onSelect(id);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && <button className="sidebar-backdrop" onClick={onCloseMobile} aria-label="Close navigation" />}
      <aside className={`sidebar-shell${collapsed ? " is-collapsed" : ""}${mobileOpen ? " mobile-open" : ""}`}>
        <div className="sidebar-top">
          <div className="brand-row">
            <div className="brand-mark"><span>M</span><i /></div>
            {!collapsed && <span className="brand-name">Martin</span>}
            <button className="icon-button sidebar-collapse" onClick={onToggleCollapsed} title={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
              {collapsed ? <ChevronsRight size={17} /> : <ChevronsLeft size={17} />}
            </button>
            <button className="icon-button mobile-close" onClick={onCloseMobile} aria-label="Close navigation"><X size={18} /></button>
          </div>
          <button className="new-chat-button" onClick={() => { onNewChat(); onCloseMobile(); }} title="New chat">
            <MessageSquarePlus size={17} strokeWidth={1.8} />
            {!collapsed && <><span>New chat</span><kbd>Ctrl K</kbd></>}
          </button>
          {!collapsed && (
            <label className="search-field">
              <Search size={15} />
              <input ref={searchRef} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search conversations" aria-label="Search conversations" />
              {query && <button type="button" className="search-clear" onClick={() => setQuery("")} aria-label="Clear search"><X size={13} /></button>}
              {!query && <kbd>/</kbd>}
            </label>
          )}
        </div>

        <div className="history-heading">
          {!collapsed ? <><span>Your conversations</span><ChevronDown size={13} /></> : <span className="collapsed-history-icon"><Clock3 size={16} /></span>}
        </div>

        <nav className="conversation-list" aria-label="Conversation history">
          {groups.map((group) => (
            <section className="conversation-group" key={group.title}>
              {!collapsed && <h2>{group.title}</h2>}
              {group.conversations.map((conversation) => (
                <div className={`conversation-row${activeId === conversation.id ? " is-active" : ""}`} key={conversation.id}>
                  <button
                    className="conversation-select"
                    onClick={() => selectConversation(conversation.id)}
                    title={collapsed ? conversation.title : undefined}
                  >
                    <span className="conversation-dot" />
                    {!collapsed && <span className="conversation-title">{conversation.title}</span>}
                  </button>
                  {!collapsed && (
                    <button className="conversation-menu-button" onClick={() => setMenuId(menuId === conversation.id ? null : conversation.id)} aria-label={`Conversation options for ${conversation.title}`}>
                      <MoreHorizontal size={16} />
                    </button>
                  )}
                  {menuId === conversation.id && (
                    <>
                      <button className="menu-dismiss" onClick={() => setMenuId(null)} aria-label="Close conversation menu" />
                      <div className="conversation-menu">
                        <button onClick={() => { onDelete(conversation.id); setMenuId(null); }}>
                          <Trash2 size={14} /> Delete conversation
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </section>
          ))}
          {groups.length === 0 && (
            <div className="history-empty">
              {!collapsed && <span>{query ? "No matching conversations" : "Your chats will show up here."}</span>}
            </div>
          )}
        </nav>

        <div className="sidebar-footer">
          <button className="settings-link" onClick={onOpenSettings} title="Settings">
            <Settings2 size={17} strokeWidth={1.7} />
            {!collapsed && <span>Settings</span>}
          </button>
          <div className="sidebar-version">{!collapsed && <span>MADE FOR THE CURIOUS</span>}<Bot size={14} /></div>
        </div>
      </aside>
    </>
  );
}
