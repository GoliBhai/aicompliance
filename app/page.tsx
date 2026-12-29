"use client";

import { useEffect, useRef, useState } from "react";
import type {
  ChangeEvent,
  FormEvent,
  KeyboardEvent,
  ReactNode,
} from "react";

// ======================================================
// 1. ICONS
// ======================================================

type IconName =
  | "shield"
  | "panel"
  | "plus"
  | "chat"
  | "files"
  | "risk"
  | "report"
  | "clip"
  | "mic"
  | "send"
  | "clock"
  | "target"
  | "close"
  | "stop"
  | "settings";

const paths: Record<IconName, ReactNode> = {
  shield: (
    <>
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="m9 12 2 2 4-5" />
    </>
  ),
  panel: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="3" />
      <path d="M9 4v16" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  chat: (
    <path d="M20 11.5a8 8 0 0 1-8 8H5l1.5-4A8 8 0 1 1 20 11.5Z" />
  ),
  files: (
    <>
      <rect x="7" y="5" width="13" height="16" rx="2" />
      <path d="M16 5V3H4v15h3m4-8h5m-5 4h5" />
    </>
  ),
  risk: (
    <>
      <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
      <path d="M12 8v5m0 3h.01" />
    </>
  ),
  report: (
    <>
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 16v-3m4 3V8m4 8v-5" />
    </>
  ),
  clip: (
    <path d="m21 11-9.2 9.2a5 5 0 0 1-7.1-7.1l10-10a3.5 3.5 0 0 1 5 5L9.5 18.3a2 2 0 0 1-2.8-2.8L15 7" />
  ),
  mic: (
    <>
      <rect x="9" y="2" width="6" height="13" rx="3" />
      <path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-4 0h8" />
    </>
  ),
  send: <path d="M12 19V5m-6 6 6-6 6 6" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  close: <path d="m6 6 12 12M18 6 6 18" />,
  stop: <rect x="7" y="7" width="10" height="10" rx="2" />,
  settings: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2" />
    </>
  ),
};

function Icon({
  name,
  size = 20,
}: {
  name: IconName;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

// ======================================================
// 2. DATA TYPES
// ======================================================

type View =
  | "Assistant"
  | "Documents"
  | "Risk Analysis"
  | "Reports"
  | "Settings";

type Attachment = {
  id: string;
  file: File;
};

type Message = {
  id: string;
  text: string;
  attachments: Attachment[];
};

type Chat = {
  id: string;
  title: string;
  messages: Message[];
};

// ======================================================
// 3. SIDEBAR CONFIGURATION
// ======================================================

const nav: { name: View; icon: IconName }[] = [
  { name: "Assistant", icon: "chat" },
  { name: "Documents", icon: "files" },
  { name: "Risk Analysis", icon: "risk" },
  { name: "Reports", icon: "report" },
];

// ======================================================
// 4. COMPLIANCE METRICS
// ======================================================

const metrics: {
  label: string;
  value: string;
  icon: IconName;
  view: View;
  color: string;
  detail: string;
}[] = [
  {
    label: "Docs analysed",
    value: "0",
    icon: "files",
    view: "Documents",
    color: "blue",
    detail: "Completed analyses",
  },
  {
    label: "Risks flagged",
    value: "—",
    icon: "risk",
    view: "Risk Analysis",
    color: "amber",
    detail: "Awaiting analysis",
  },
  {
    label: "Review time saved",
    value: "—",
    icon: "clock",
    view: "Reports",
    color: "green",
    detail: "Needs a timed baseline",
  },
  {
    label: "AI accuracy",
    value: "—",
    icon: "target",
    view: "Reports",
    color: "purple",
    detail: "Needs labelled test data",
  },
];

// ======================================================
// 5. FILE CONFIGURATION
// ======================================================

const uid = () => crypto.randomUUID();

const maxBytes = 25 * 1024 * 1024;

const fileAccept =
  ".pdf,.docx,.txt,.csv,.xlsx,.md,.png,.jpg,.jpeg,.webp,.tif,.tiff";

const readableSize = (bytes: number) =>
  bytes < 1024
    ? bytes + " B"
    : bytes < 1024 * 1024
    ? (bytes / 1024).toFixed(1) + " KB"
    : (bytes / 1024 / 1024).toFixed(1) + " MB";

// ======================================================
// 6. MAIN APPLICATION
// ======================================================

export default function ComplianceChecker() {
  const [view, setView] = useState<View>("Assistant");
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const [chats, setChats] = useState<Chat[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [library, setLibrary] = useState<Attachment[]>([]);

  const [notice, setNotice] = useState("");
  const [recording, setRecording] = useState(false);
  const [micPending, setMicPending] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(true);

  const active = chats.find((c) => c.id === activeId);
  const messages = active?.messages ?? [];

  useEffect(() => {
    mountedRef.current = true;

    return () => {
      mountedRef.current = false;

      const recorder = recorderRef.current;

      if (recorder) {
        recorder.onstop = null;

        if (recorder.state !== "inactive") {
          recorder.stop();
        }
      }

      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [chats, activeId, view]);

  // ====================================================
  // 7. NAVIGATION
  // ====================================================

  function navigate(next: View) {
    setView(next);
    setMobileOpen(false);
  }

  function newChat() {
    setActiveId(null);
    setDraft("");
    setAttachments([]);
    setNotice("");
    navigate("Assistant");
  }

  function selectChat(id: string) {
    setActiveId(id);
    setDraft("");
    setAttachments([]);
    setNotice("");
    navigate("Assistant");
  }

  // ====================================================
  // 8. DOCUMENT ATTACHMENTS
  // ====================================================

  function addFiles(files: File[]) {
    const valid: Attachment[] = [];
    const rejected: string[] = [];

    for (const file of files) {
      const supported =
        fileAccept
          .split(",")
          .some((ext) => file.name.toLowerCase().endsWith(ext)) ||
        file.type.startsWith("audio/");

      if (file.size > maxBytes || file.size === 0 || !supported) {
        rejected.push(file.name);
        continue;
      }

      valid.push({
        id: uid(),
        file,
      });
    }

    setAttachments((prev) => [...prev, ...valid]);
    setLibrary((prev) => [...prev, ...valid]);

    setNotice(
      rejected.length
        ? "Skipped unsupported, empty or over 25 MB files: " +
            rejected.join(", ")
        : valid.length
        ? "Files attached locally. No upload to a server."
        : ""
    );

    if (valid.length) {
      navigate("Assistant");
    }
  }

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    addFiles(Array.from(event.target.files ?? []));
    event.target.value = "";
  }

  // ====================================================
  // 9. MICROPHONE RECORDING
  // ====================================================

  async function toggleVoice() {
    if (recording) {
      recorderRef.current?.stop();
      return;
    }

    if (micPending) return;

    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setNotice(
        "Microphone recording requires a supported browser and HTTPS or localhost."
      );
      return;
    }

    setMicPending(true);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
      });

      if (!mountedRef.current) {
        stream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = stream;

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;

      const chunks: Blob[] = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size) {
          chunks.push(event.data);
        }
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());

        streamRef.current = null;
        recorderRef.current = null;

        if (!mountedRef.current) return;

        const type = recorder.mimeType || "audio/webm";

        const extension = type.includes("mp4")
          ? "m4a"
          : type.includes("ogg")
          ? "ogg"
          : "webm";

        const audio = new File(
          chunks,
          "voice-command-" + Date.now() + "." + extension,
          { type }
        );

        addFiles([audio]);
        setRecording(false);

        if (audio.size > 0 && audio.size <= maxBytes) {
          setNotice(
            "Voice command recorded locally. Transcription requires the Python backend."
          );
        }
      };

      recorder.onerror = () => {
        stream.getTracks().forEach((track) => track.stop());
        setRecording(false);
        setNotice("Recording failed. Please try again.");
      };

      recorder.start();
      setRecording(true);

      setNotice("Recording… Click stop when you finish speaking.");
    } catch {
      streamRef.current?.getTracks().forEach((track) => track.stop());

      setNotice("Microphone unavailable or permission denied.");
    } finally {
      if (mountedRef.current) {
        setMicPending(false);
      }
    }
  }

  // ====================================================
  // 10. SEND MESSAGE
  // ====================================================

  function submit(event?: FormEvent) {
    event?.preventDefault();

    if (
      recording ||
      micPending ||
      (!draft.trim() && !attachments.length)
    ) {
      return;
    }

    const message: Message = {
      id: uid(),
      text: draft.trim(),
      attachments,
    };

    if (active) {
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === active.id
            ? {
                ...chat,
                messages: [...chat.messages, message],
              }
            : chat
        )
      );
    } else {
      const id = uid();

      setChats((prev) => [
        {
          id,
          title: (
            draft.trim() ||
            attachments[0]?.file.name ||
            "New review"
          ).slice(0, 48),
          messages: [message],
        },
        ...prev,
      ]);

      setActiveId(id);
    }

    setDraft("");
    setAttachments([]);
    setNotice("");

    navigate("Assistant");
  }

  function onKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      submit();
    }
  }

  // ====================================================
  // 11. CHAT INPUT BOX
  // ====================================================

  const composer = (
    <form
      className="composer"
      onSubmit={submit}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        addFiles(Array.from(event.dataTransfer.files));
      }}
    >
      {attachments.length > 0 && (
        <div className="attachments">
          {attachments.map((attachment) => (
            <div className="attachment" key={attachment.id}>
              <Icon
                name={
                  attachment.file.type.startsWith("audio/")
                    ? "mic"
                    : "files"
                }
                size={17}
              />

              <span>
                <b title={attachment.file.name}>
                  {attachment.file.name}
                </b>

                <small>
                  {readableSize(attachment.file.size)}
                </small>
              </span>

              <button
                type="button"
                className="icon-btn"
                aria-label={"Remove " + attachment.file.name}
                onClick={() =>
                  setAttachments((prev) =>
                    prev.filter((item) => item.id !== attachment.id)
                  )
                }
              >
                <Icon name="close" size={15} />
              </button>
            </div>
          ))}
        </div>
      )}

      <textarea
        ref={textareaRef}
        aria-label="Compliance question"
        placeholder="Ask a compliance question…"
        rows={2}
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={onKey}
      />

      <div className="composer-bar">
        <button
          type="button"
          className="attach-btn"
          onClick={() => inputRef.current?.click()}
        >
          <Icon name="clip" size={19} />
          <span>Add files</span>
        </button>

        <span className="file-hint">
          PDF, DOCX, TXT, images
        </span>

        <div className="spacer" />

        <button
          type="button"
          className={"icon-btn voice " + (recording ? "recording" : "")}
          aria-label={recording ? "Stop recording" : "Record voice command"}
          title={recording ? "Stop recording" : "Record voice command locally"}
          onClick={toggleVoice}
          disabled={micPending}
        >
          <Icon name={recording ? "stop" : "mic"} />
        </button>

        <button
          type="submit"
          className="send-btn"
          disabled={
            recording ||
            micPending ||
            (!draft.trim() && !attachments.length)
          }
          aria-label="Send request"
        >
          <Icon name="send" />
        </button>
      </div>
    </form>
  );

  // ====================================================
  // 12. FRONTEND LAYOUT
  // ====================================================

  return (
    <div className={"shell " + (collapsed ? "collapsed" : "")}>

      {mobileOpen && (
        <button
          className="mobile-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* SIDEBAR */}

      <aside
        className={"sidebar " + (mobileOpen ? "mobile-open" : "")}
        aria-label="Navigation"
      >
        <div className="brand">
          <div className="brand-icon">
            <Icon name="shield" size={23} />
          </div>

          <div className="brand-label">
  <h1 className="brand-title">
    AI Compliance Checker
  </h1>
</div>

          <button
            className="icon-btn collapse-btn"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
            onClick={() => {
              setCollapsed(true);
              setMobileOpen(false);
            }}
          >
            <Icon name="panel" size={18} />
          </button>
        </div>

        <button
          className="new-chat"
          onClick={newChat}
          title="New chat"
        >
          <Icon name="plus" />
          <span>New chat</span>
        </button>

        <div className="nav-section">Workspace</div>

        <nav>
          {nav.map((item) => (
            <button
              key={item.name}
              title={item.name}
              aria-current={view === item.name ? "page" : undefined}
              className={
                "nav-item " +
                (view === item.name ? "selected" : "")
              }
              onClick={() => navigate(item.name)}
            >
              <Icon name={item.icon} />
              <span>{item.name}</span>
            </button>
          ))}
        </nav>

        <div className="nav-section recents">Recent chats</div>

        <div className="history">
          {!chats.length && <p>No conversations yet</p>}

          {chats.map((chat) => (
            <button
              key={chat.id}
              title={chat.title}
              className={
                "nav-item history-item " +
                (activeId === chat.id && view === "Assistant"
                  ? "selected"
                  : "")
              }
              onClick={() => selectChat(chat.id)}
            >
              <Icon name="chat" size={17} />
              <span>{chat.title}</span>
            </button>
          ))}
        </div>

        <div className="sidebar-bottom">
          <button
            className={
              "nav-item " +
              (view === "Settings" ? "selected" : "")
            }
            title="Settings"
            onClick={() => navigate("Settings")}
          >
            <Icon name="settings" />
            <span>Settings</span>
          </button>

        </div>
      </aside>

      {/* MAIN APPLICATION */}

      <main className="main">

        <header className="header">
          <button
            className="icon-btn header-toggle desktop-toggle"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed((value) => !value)}
          >
            <Icon name="panel" />
          </button>

          <button
            className="icon-btn header-toggle mobile-toggle"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
          >
            <Icon name="panel" />
          </button>

          <h1>AI Compliance Checker</h1>

          <div className="spacer" />

        </header>

        <input
          ref={inputRef}
          type="file"
          multiple
          accept={fileAccept}
          onChange={chooseFile}
          hidden
        />

        {/* ASSISTANT PAGE */}

        {view === "Assistant" ? (
          <div
            className={
              "assistant-view " +
              (messages.length ? "has-messages" : "")
            }
          >
            {!messages.length ? (

              <div className="welcome">

                <div className="hero-icon">
                  <Icon name="shield" size={32} />
                </div>

                <h2>What would you like to review?</h2>

                <p>Upload a technical document.</p>

                {composer}

                <div className="notice" role="status">
                  {notice}
                </div>

                {/* COMPLIANCE METRIC CARDS */}

                <div className="metric-grid">
                  {metrics.map((metric) => (
                    <button
                      key={metric.label}
                      className="metric"
                      onClick={() => navigate(metric.view)}
                    >
                      <span className={"metric-icon " + metric.color}>
                        <Icon name={metric.icon} size={19} />
                      </span>

                      <span className="metric-label">
                        {metric.label}
                      </span>

                      <strong>{metric.value}</strong>
                      <small>{metric.detail}</small>
                    </button>
                  ))}
                </div>
              </div>

            ) : (

              <>
                <div className="message-scroll" ref={scrollRef}>
                  <div className="message-list">

                    {messages.map((message) => (
                      <div className="message-group" key={message.id}>

                        <div className="user-message">

                          {message.attachments.map((attachment) => (
                            <div
                              className="message-file"
                              key={attachment.id}
                            >
                              <Icon name="files" size={16} />
                              {attachment.file.name}
                            </div>
                          ))}

                          {message.text && <p>{message.text}</p>}
                        </div>

                        <div className="assistant-message">

                          <div className="small-shield">
                            <Icon name="shield" size={20} />
                          </div>

                          <div>
                            <strong>AI Compliance Checker</strong>

                            <p>
                              Request captured in this session.
                              The compliance engine is not connected yet,
                              so no analysis or AI response has been generated.
                            </p>
                          </div>

                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bottom-composer">
                  {composer}

                  <div className="notice" role="status">
                    {notice}
                  </div>
                </div>
              </>

            )}

            <footer>
              Local session only. No documents are transmitted or analysed.
            </footer>

          </div>

        ) : (

          /* DOCUMENTS, RISKS, REPORTS AND SETTINGS */

          <section className="content">

            <div className="section-head">
              <div>
                <h2>{view}</h2>

                <p>
                  {view === "Documents"
                    ? "Manage documents attached during this session."
                    : view === "Risk Analysis"
                    ? "Review compliance violations when analysis is connected."
                    : view === "Reports"
                    ? "View compliance reports and validated performance metrics."
                    : "Application configuration and privacy."}
                </p>
              </div>

              {view === "Documents" && (
                <button
                  className="primary-btn"
                  onClick={() => inputRef.current?.click()}
                >
                  <Icon name="plus" size={18} />
                  Add files
                </button>
              )}
            </div>

            {/* DOCUMENTS PAGE */}

            {view === "Documents" ? (
              <div className="surface">

                {library.length ? (
                  <div className="document-list">

                    {library.map((attachment) => (
                      <div className="document-row" key={attachment.id}>

                        <span className="metric-icon blue">
                          <Icon name="files" />
                        </span>

                        <div className="doc-info">
                          <strong>{attachment.file.name}</strong>

                          <small>
                            {readableSize(attachment.file.size)}
                            {" · Local attachment"}
                          </small>
                        </div>

                        <span className="tag">Not analysed</span>

                        <button
                          className="icon-btn"
                          title="Attach to question"
                          aria-label={"Attach " + attachment.file.name}
                          onClick={() => {
                            setAttachments((prev) =>
                              prev.some((item) => item.id === attachment.id)
                                ? prev
                                : [...prev, attachment]
                            );

                            navigate("Assistant");
                          }}
                        >
                          <Icon name="plus" />
                        </button>

                      </div>
                    ))}
                  </div>

                ) : (

                  <div className="empty">
                    <Icon name="files" size={38} />

                    <h3>No documents yet</h3>

                    <p>Add a PDF, DOCX, text file or image to get started.</p>

                    <button
                      className="primary-btn"
                      onClick={() => inputRef.current?.click()}
                    >
                      Choose files
                    </button>
                  </div>
                )}
              </div>

            ) : view === "Settings" ? (

              /* SETTINGS PAGE */

              <div className="surface settings">
                <h3>Connection</h3>
                <p>Python / FastAPI: not connected</p>

                <h3>Data handling</h3>
                <p>
                  Files, recordings and conversations remain in
                  browser memory until this page is refreshed or closed.
                  No document is sent to Vercel or an AI service.
                </p>

                <h3>Voice input</h3>
                <p>
                  Microphone recording is available locally.
                  Speech-to-text will be implemented in the Python backend.
                </p>
              </div>

            ) : (

              /* RISK ANALYSIS AND REPORTS */

              <div className="surface empty">
                <Icon
                  name={view === "Reports" ? "report" : "risk"}
                  size={40}
                />

                <h3>
                  {view === "Reports"
                    ? "No reports available"
                    : "No analysis results yet"}
                </h3>

                <p>
                  Connect the Python compliance engine to populate
                  this workspace with actual results.
                </p>

                <button
                  className="primary-btn"
                  onClick={() => navigate("Assistant")}
                >
                  Return to assistant
                </button>
              </div>

            )}

          </section>
        )}

      </main>
    </div>
  );
}