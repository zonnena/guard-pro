"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Send,
  Bot,
  User,
  Loader2,
  Database,
  Sparkles,
  Trash2,
  History,
  Plus,
  X,
  MessageSquare,
} from "lucide-react";
import { useTranslation } from "@/components/DirectionProvider";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  toolCalls?: { name: string; summary?: string }[];
  isStreaming?: boolean;
}

interface SSEEvent {
  type: "text" | "tool_start" | "tool_end" | "done" | "error";
  content?: string;
  name?: string;
  input?: Record<string, unknown>;
  summary?: string;
  message?: string;
}

interface ConversationSummary {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  _count: { messages: number };
}

const TOOL_LABELS: Record<string, string> = {
  get_dashboard_stats: "Checking system stats",
  search_incidents: "Searching incidents",
  list_guards: "Looking up guards",
  list_properties: "Listing properties",
  list_tours: "Listing tours",
  list_tasks: "Checking tasks",
  get_recent_scans: "Fetching recent scans",
  get_active_shifts: "Checking active shifts",
  create_task: "Creating task",
  update_incident_status: "Updating incident",
  get_parking_summary: "Checking parking data",
  analyze_patrol_coverage: "Analyzing patrol coverage",
  get_guard_performance: "Analyzing guard performance",
  get_shift_timeline: "Loading shift timeline",
  detect_anomalies: "Scanning for anomalies",
  broadcast_alert: "Broadcasting alert",
};

const SUGGESTIONS = [
  "What's the current status of operations?",
  "Show me all open HIGH/CRITICAL incidents",
  "Which guards are currently on duty?",
  "Analyze patrol coverage for the last 24 hours",
  "Detect any security anomalies",
  "Show guard performance metrics for this week",
];

export default function AgentChat() {
  const { t } = useTranslation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeTools, setActiveTools] = useState<string[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, activeTools, scrollToBottom]);

  // Fetch conversation history
  const fetchHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await fetch("/api/agent/conversations");
      if (res.ok) {
        setConversations(await res.json());
      }
    } catch {
      // ignore
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    if (showHistory) fetchHistory();
  }, [showHistory, fetchHistory]);

  // Auto-save conversation after a response completes
  const saveConversation = useCallback(
    async (msgs: Message[]) => {
      const finishedMessages = msgs.filter(
        (m) => m.content && !m.isStreaming,
      );
      if (finishedMessages.length < 2) return;

      const firstUserMsg = finishedMessages.find((m) => m.role === "user");
      const title = firstUserMsg?.content.slice(0, 80) || "Conversation";

      const payload = finishedMessages.map((m) => ({
        role: m.role,
        content: m.content,
        toolCalls: m.toolCalls || [],
      }));

      try {
        if (conversationId) {
          await fetch(`/api/agent/conversations/${conversationId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, messages: payload }),
          });
        } else {
          const res = await fetch("/api/agent/conversations", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, messages: payload }),
          });
          if (res.ok) {
            const data = await res.json();
            setConversationId(data.id);
          }
        }
      } catch {
        // silent fail — saving is best-effort
      }
    },
    [conversationId],
  );

  // Load a previous conversation
  const loadConversation = async (id: string) => {
    try {
      const res = await fetch(`/api/agent/conversations/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      const loadedMessages: Message[] = data.messages.map(
        (m: { id: string; role: string; content: string; toolCalls?: { name: string; summary?: string }[] }) => ({
          id: m.id,
          role: m.role as "user" | "assistant",
          content: m.content,
          toolCalls: m.toolCalls || [],
          isStreaming: false,
        }),
      );
      setMessages(loadedMessages);
      setConversationId(id);
      setShowHistory(false);
    } catch {
      // ignore
    }
  };

  const deleteConversation = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await fetch(`/api/agent/conversations/${id}`, { method: "DELETE" });
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (conversationId === id) {
        setMessages([]);
        setConversationId(null);
      }
    } catch {
      // ignore
    }
  };

  const handleSend = async (text?: string) => {
    const userText = (text || input).trim();
    if (!userText || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: userText,
    };

    const assistantMessage: Message = {
      id: crypto.randomUUID(),
      role: "assistant",
      content: "",
      toolCalls: [],
      isStreaming: true,
    };

    setMessages((prev) => [...prev, userMessage, assistantMessage]);
    setInput("");
    setIsLoading(true);
    setActiveTools([]);

    // Build conversation history for the API
    const apiMessages = [
      ...messages
        .filter((m) => m.content)
        .map((m) => ({ role: m.role, content: m.content })),
      { role: "user" as const, content: userText },
    ];

    const abortController = new AbortController();
    abortRef.current = abortController;

    try {
      const response = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: apiMessages }),
        signal: abortController.signal,
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || `HTTP ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const jsonStr = line.slice(6);

          let event: SSEEvent;
          try {
            event = JSON.parse(jsonStr);
          } catch {
            continue;
          }

          switch (event.type) {
            case "text":
              setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last && last.role === "assistant") {
                  last.content += event.content || "";
                }
                return updated;
              });
              break;

            case "tool_start":
              if (event.name) {
                setActiveTools((prev) => [...prev, event.name!]);
                setMessages((prev) => {
                  const updated = [...prev];
                  const last = updated[updated.length - 1];
                  if (last && last.role === "assistant") {
                    last.toolCalls = [
                      ...(last.toolCalls || []),
                      { name: event.name! },
                    ];
                  }
                  return updated;
                });
              }
              break;

            case "tool_end":
              if (event.name) {
                setActiveTools((prev) => prev.filter((t) => t !== event.name));
                setMessages((prev) => {
                  const updated = [...prev];
                  const last = updated[updated.length - 1];
                  if (last && last.role === "assistant" && last.toolCalls) {
                    const tc = last.toolCalls.find((t) => t.name === event.name && !t.summary);
                    if (tc) tc.summary = event.summary;
                  }
                  return updated;
                });
              }
              break;

            case "done":
              setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last && last.role === "assistant") {
                  last.isStreaming = false;
                }
                // Auto-save after response completes
                saveConversation(updated);
                return updated;
              });
              break;

            case "error":
              setMessages((prev) => {
                const updated = [...prev];
                const last = updated[updated.length - 1];
                if (last && last.role === "assistant") {
                  last.content += `\n\n**Error:** ${event.message}`;
                  last.isStreaming = false;
                }
                return updated;
              });
              break;
          }
        }
      }
    } catch (err: unknown) {
      if ((err as Error).name === "AbortError") return;
      setMessages((prev) => {
        const updated = [...prev];
        const last = updated[updated.length - 1];
        if (last && last.role === "assistant") {
          last.content = `**Error:** ${(err as Error).message || "Failed to connect to AI agent"}`;
          last.isStreaming = false;
        }
        return updated;
      });
    } finally {
      setIsLoading(false);
      setActiveTools([]);
      abortRef.current = null;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const newChat = () => {
    if (isLoading) {
      abortRef.current?.abort();
    }
    setMessages([]);
    setConversationId(null);
    setIsLoading(false);
    setActiveTools([]);
  };

  return (
    <div className="flex h-[calc(100vh-10rem)] bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* History Sidebar */}
      {showHistory && (
        <div className="w-72 border-e border-slate-200 flex flex-col bg-slate-50 flex-shrink-0">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
            <h4 className="text-sm font-semibold text-slate-700">{t("agent.history") || "History"}</h4>
            <button
              onClick={() => setShowHistory(false)}
              className="p-1 text-slate-400 hover:text-slate-600 rounded transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {historyLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
              </div>
            ) : conversations.length === 0 ? (
              <div className="text-center py-8 px-4">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                <p className="text-xs text-slate-400">{t("agent.noHistory") || "No previous conversations"}</p>
              </div>
            ) : (
              <div className="py-2">
                {conversations.map((conv) => (
                  <button
                    key={conv.id}
                    onClick={() => loadConversation(conv.id)}
                    className={`w-full text-start px-4 py-2.5 hover:bg-slate-100 transition-colors group ${
                      conversationId === conv.id ? "bg-violet-50 border-e-2 border-violet-500" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-slate-700 truncate">
                          {conv.title}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {conv._count.messages} messages &middot;{" "}
                          {new Date(conv.updatedAt).toLocaleDateString()}
                        </p>
                      </div>
                      <button
                        onClick={(e) => deleteConversation(conv.id, e)}
                        className="p-1 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Chat Area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-800 text-sm">
                {t("agent.title")}
              </h3>
              <p className="text-xs text-slate-400">
                {isLoading ? t("agent.thinking") : t("agent.ready")}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setShowHistory(!showHistory)}
              className={`p-2 rounded-lg transition-colors ${
                showHistory
                  ? "text-violet-600 bg-violet-50"
                  : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              }`}
              title="Chat history"
            >
              <History className="w-4 h-4" />
            </button>
            <button
              onClick={newChat}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              title="New chat"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center px-4">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-violet-100 to-blue-100 flex items-center justify-center mb-4">
                <Bot className="w-8 h-8 text-violet-600" />
              </div>
              <h3 className="text-lg font-semibold text-slate-700 mb-2">
                {t("agent.welcomeTitle")}
              </h3>
              <p className="text-sm text-slate-500 max-w-md mb-6">
                {t("agent.welcomeDescription")}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-lg w-full">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => handleSend(s)}
                    className="text-start px-3 py-2.5 text-xs text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}
            >
              {msg.role === "assistant" && (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}
              <div
                className={`max-w-[80%] ${
                  msg.role === "user"
                    ? "bg-blue-600 text-white rounded-2xl rounded-br-md px-4 py-2.5"
                    : "bg-slate-50 text-slate-800 rounded-2xl rounded-bl-md px-4 py-3"
                }`}
              >
                {/* Tool calls indicator */}
                {msg.role === "assistant" && msg.toolCalls && msg.toolCalls.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {msg.toolCalls.map((tc, i) => (
                      <span
                        key={i}
                        className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full ${
                          tc.summary
                            ? "bg-green-100 text-green-700"
                            : "bg-amber-100 text-amber-700"
                        }`}
                      >
                        {tc.summary ? (
                          <Database className="w-2.5 h-2.5" />
                        ) : (
                          <Loader2 className="w-2.5 h-2.5 animate-spin" />
                        )}
                        {TOOL_LABELS[tc.name] || tc.name}
                      </span>
                    ))}
                  </div>
                )}

                {/* Message content */}
                {msg.content ? (
                  <div
                    className={`text-sm whitespace-pre-wrap break-words leading-relaxed ${
                      msg.role === "user" ? "" : "prose prose-sm prose-slate max-w-none"
                    }`}
                    dangerouslySetInnerHTML={
                      msg.role === "assistant"
                        ? { __html: formatMarkdown(msg.content) }
                        : undefined
                    }
                  >
                    {msg.role === "user" ? msg.content : undefined}
                  </div>
                ) : msg.isStreaming ? (
                  <div className="flex items-center gap-2 text-sm text-slate-400">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    {activeTools.length > 0
                      ? TOOL_LABELS[activeTools[0]] || "Processing..."
                      : t("agent.thinking")}
                  </div>
                ) : null}

                {/* Streaming cursor */}
                {msg.isStreaming && msg.content && (
                  <span className="inline-block w-1.5 h-4 bg-violet-500 animate-pulse ms-0.5 align-text-bottom rounded-sm" />
                )}
              </div>
              {msg.role === "user" && (
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          ))}

          {/* Active tool indicator */}
          {isLoading && activeTools.length > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
              <Database className="w-3.5 h-3.5 animate-pulse" />
              {TOOL_LABELS[activeTools[activeTools.length - 1]] || "Querying database..."}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="px-4 py-3 border-t border-slate-200">
          <div className="flex items-end gap-2">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={t("agent.placeholder")}
                disabled={isLoading}
                rows={1}
                className="w-full resize-none rounded-xl border border-slate-300 bg-white px-4 py-2.5 pe-12 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ maxHeight: "120px" }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = "auto";
                  target.style.height = Math.min(target.scrollHeight, 120) + "px";
                }}
              />
              {!isLoading && (
                <span className="absolute end-3 bottom-2.5 text-[10px] text-slate-300">
                  Enter
                </span>
              )}
            </div>
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isLoading}
              className="p-2.5 rounded-xl bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex-shrink-0"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </button>
          </div>
          <p className="text-[10px] text-slate-400 mt-1.5 text-center">
            {t("agent.disclaimer")}
          </p>
        </div>
      </div>
    </div>
  );
}

// Simple markdown-to-HTML formatter for assistant messages
function formatMarkdown(text: string): string {
  return text
    // Bold
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    // Italic
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    // Inline code
    .replace(/`([^`]+)`/g, '<code class="bg-slate-200 px-1 py-0.5 rounded text-xs">$1</code>')
    // Headers
    .replace(/^### (.+)$/gm, '<h4 class="font-semibold text-slate-800 mt-2 mb-1">$1</h4>')
    .replace(/^## (.+)$/gm, '<h3 class="font-bold text-slate-800 mt-3 mb-1">$1</h3>')
    // Bullet points
    .replace(/^[-•] (.+)$/gm, '<div class="flex gap-1.5 ms-1"><span class="text-slate-400">•</span><span>$1</span></div>')
    // Numbered lists
    .replace(/^(\d+)\. (.+)$/gm, '<div class="flex gap-1.5 ms-1"><span class="text-slate-400 font-medium">$1.</span><span>$2</span></div>')
    // Line breaks
    .replace(/\n/g, "<br/>");
}
