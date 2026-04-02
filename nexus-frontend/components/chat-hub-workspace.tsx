"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChatMessage, ChatSubmission, useNexusAI } from "@/components/app-provider";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { consumePendingMedia, readFileAsDataUrl } from "@/utils/pendingMedia";

function ComposerIcon({ action }: { action: string }) {
  const className = "h-[18px] w-[18px] stroke-[1.8]";

  if (action === "voice") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
        <path d="M12 4a3 3 0 0 0-3 3v5a3 3 0 1 0 6 0V7a3 3 0 0 0-3-3Z" />
        <path d="M19 11a7 7 0 0 1-14 0" />
        <path d="M12 18v3" />
      </svg>
    );
  }

  if (action === "files") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
        <path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9Z" />
        <path d="M14 3v6h6" />
      </svg>
    );
  }

  if (action === "video") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
        <rect x="3" y="6" width="13" height="12" rx="2" />
        <path d="m16 10 5-3v10l-5-3Z" />
      </svg>
    );
  }

  if (action === "screen") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
        <rect x="3" y="4" width="18" height="12" rx="2" />
        <path d="M8 20h8" />
        <path d="M12 16v4" />
      </svg>
    );
  }

  if (action === "attach") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
        <path d="m10 13.5 6.5-6.5a3 3 0 1 1 4.2 4.2L11.4 20.5a5 5 0 1 1-7.1-7.1l9-9a3.5 3.5 0 1 1 5 5l-9.2 9.2a2 2 0 1 1-2.8-2.8l8.5-8.5" />
      </svg>
    );
  }

  if (action === "image") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <circle cx="8.5" cy="10" r="1.5" />
        <path d="M21 15 16.5 10.5 7 19" />
      </svg>
    );
  }

  if (action === "send") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
        <path d="M22 2 11 13" />
        <path d="m22 2-7 20-4-9-9-4Z" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8h.01" />
      <path d="M11 12h1v4h1" />
    </svg>
  );
}

const guidedAudience = [
  ["Just me", "Personal use", "ME"],
  ["My team", "Small group, work", "TM"],
  ["My company", "Business / enterprise", "CO"],
  ["My customers", "Building for end-users", "CU"],
  ["Students", "Education / learning", "ST"],
  ["Anyone / public", "Open to the world", "PB"],
] as const;

const rightNav = [
  ["Browse Marketplace", "/marketplace"],
  ["Build an Agent", "/agents"],
  ["How to use Guide", "/hub"],
  ["Prompt Engineering", "/discover"],
  ["View Pricing", "/marketplace"],
  ["AI Models Analysis", "/discover"],
] as const;

const createActions = [
  "Create image",
  "Generate Audio",
  "Create video",
  "Create slides",
  "Create Infographs",
  "Create quiz",
  "Create Flashcards",
  "Create Mind map",
];

const analyzeActions = ["Analyze Data", "Write content", "Code Generation", "Document Analysis", "Translate"];
const bottomTabs = [
  "Use cases",
  "Monitor the situation",
  "Create a prototype",
  "Build a business plan",
  "Create content",
  "Analyze & research",
  "Learn something",
];
const promptIdeas = [
  "Help me find the best AI model for my project",
  "Generate realistic images for my marketing campaign",
  "Create AI agents for workflow automation",
  "I want to build an AI chatbot for my website",
  "Analyse documents and extract key information",
  "Add voice and speech recognition to my app",
];

const screenShareOptions = [
  {
    id: "screen",
    title: "Entire Screen",
    description: "Best for walkthroughs, bug reports, and full-product guidance.",
  },
  {
    id: "window",
    title: "App Window",
    description: "Share only one product window while keeping the rest private.",
  },
  {
    id: "tab",
    title: "Browser Tab",
    description: "Great for website reviews, dashboards, and live debugging in the browser.",
  },
] as const;

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function MediaPreview({ message }: { message: ChatMessage }) {
  if (!message.media) {
    return null;
  }

  if (message.media.dataUrl && message.media.kind === "audio") {
    return <audio controls className="mt-3 w-full" src={message.media.dataUrl} />;
  }

  if (message.media.dataUrl && message.media.kind === "video") {
    return <video controls className="mt-3 max-h-72 w-full rounded-2xl" src={message.media.dataUrl} />;
  }

  if (message.media.dataUrl && message.media.kind === "image") {
    return <img alt={message.media.name} className="mt-3 max-h-72 rounded-2xl object-cover" src={message.media.dataUrl} />;
  }

  if (message.media.dataUrl) {
    return (
      <a
        href={message.media.dataUrl}
        download={message.media.name}
        className="mt-3 inline-flex rounded-full border border-[#ded5ca] bg-[#faf7f2] px-4 py-2 text-sm font-medium text-[#6d6358]"
      >
        Download {message.media.name}
      </a>
    );
  }

  return (
    <div className="mt-3 rounded-2xl border border-[#eadfce] bg-[#faf7f2] px-4 py-3 text-sm text-[#7e7368]">
      Attached {message.media.kind}: {message.media.name}
    </div>
  );
}

export function ChatHubWorkspace() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { activeModelId, messages, models, sendMessage, switchModel } = useNexusAI();
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState("");
  const [selectedAudience, setSelectedAudience] = useState("Just me");
  const [composerStatus, setComposerStatus] = useState("Use the search bar, send a prompt, or switch models anytime.");
  const [hasConsumedQuery, setHasConsumedQuery] = useState(false);
  const [hasConsumedPendingMedia, setHasConsumedPendingMedia] = useState(false);
  const [isRecordingAudio, setIsRecordingAudio] = useState(false);
  const [isScreenModalOpen, setIsScreenModalOpen] = useState(false);
  const [selectedScreenShare, setSelectedScreenShare] =
    useState<(typeof screenShareOptions)[number]["id"]>("tab");
  const [shareSystemAudio, setShareSystemAudio] = useState(false);
  const [isStartingScreenShare, setIsStartingScreenShare] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const composerTools = [
    ["Voice", "Voice note", "voice"],
    ["Files", "Upload file", "files"],
    ["Video", "Create video", "video"],
    ["Screen", "Screen share", "screen"],
    ["Attach", "Attach reference", "attach"],
    ["Image", "Create image", "image"],
  ] as const;

  useEffect(() => {
    const initialQuery = searchParams.get("q");
    if (!initialQuery || hasConsumedQuery) {
      return;
    }
    setDraft(initialQuery);
    setHasConsumedQuery(true);
    void sendMessage(initialQuery).then(() => {
      setComposerStatus("Initial prompt sent from the landing page.");
      router.replace("/hub");
    });
  }, [hasConsumedQuery, router, searchParams, sendMessage]);

  useEffect(() => {
    if (hasConsumedPendingMedia) {
      return;
    }

    const pendingMedia = consumePendingMedia();
    if (!pendingMedia) {
      setHasConsumedPendingMedia(true);
      return;
    }

    setHasConsumedPendingMedia(true);
    void sendMessage(pendingMedia).then(() => {
      setComposerStatus(`${pendingMedia.media.name} sent as ${pendingMedia.media.kind}.`);
      router.replace("/hub");
    });
  }, [hasConsumedPendingMedia, router, sendMessage]);

  useEffect(() => {
    return () => {
      screenStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  const filteredModels = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return models;
    return models.filter(
      (model) => model.name.toLowerCase().includes(query) || model.lab.toLowerCase().includes(query),
    );
  }, [models, search]);

  const submit = async (text: string) => {
    if (!text.trim()) return;
    await sendMessage(text);
    setDraft("");
    setComposerStatus("Message sent successfully.");
  };

  const sendMediaFile = async (
    file: File,
    kind: "audio" | "video" | "image" | "file",
    fallbackContent?: string,
    durationMs?: number,
  ) => {
    const dataUrl = await readFileAsDataUrl(file);
    const payload: ChatSubmission = {
      content: fallbackContent,
      messageType: kind,
      media: {
        kind,
        name: file.name,
        mimeType: file.type || "application/octet-stream",
        dataUrl,
        sizeBytes: file.size,
        durationMs,
      },
    };
    await sendMessage(payload);
    setComposerStatus(`${file.name} sent as ${kind}.`);
    setDraft("");
  };

  const stopVoiceRecording = () => {
    mediaRecorderRef.current?.stop();
    setIsRecordingAudio(false);
  };

  const startScreenShare = async () => {
    if (!navigator.mediaDevices?.getDisplayMedia) {
      setComposerStatus("Screen sharing is not supported in this browser.");
      setIsScreenModalOpen(false);
      return;
    }

    setIsStartingScreenShare(true);

    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: true,
        audio: shareSystemAudio,
      });

      screenStreamRef.current?.getTracks().forEach((track) => track.stop());
      screenStreamRef.current = stream;

      const videoTrack = stream.getVideoTracks()[0];
      const shareLabel =
        screenShareOptions.find((item) => item.id === selectedScreenShare)?.title ?? "Screen";
      const context = videoTrack?.label?.trim() || shareLabel;

      setDraft(
        `Help me with live guidance while I share ${shareLabel.toLowerCase()}: ${context}`,
      );
      setComposerStatus(`${shareLabel} connected. Add your question and press send.`);
      setIsScreenModalOpen(false);

      stream.getTracks().forEach((track) => {
        track.addEventListener("ended", () => {
          setComposerStatus("Screen sharing ended. You can start a new share anytime.");
        });
      });
    } catch {
      setComposerStatus("Screen share was cancelled or could not start.");
    } finally {
      setIsStartingScreenShare(false);
    }
  };

  const startVoiceRecording = async () => {
    if (isRecordingAudio) {
      stopVoiceRecording();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setComposerStatus("Voice recording is not supported in this browser.");
      return;
    }

    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const recorder = new MediaRecorder(stream);
    const startedAt = Date.now();
    audioChunksRef.current = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunksRef.current.push(event.data);
      }
    };
    recorder.onstop = async () => {
      const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || "audio/webm" });
      const file = new File([blob], `voice-note-${Date.now()}.webm`, {
        type: blob.type || "audio/webm",
      });
      stream.getTracks().forEach((track) => track.stop());
      await sendMediaFile(file, "audio", draft.trim() || "Voice note from NexusAI composer", Date.now() - startedAt);
      audioChunksRef.current = [];
    };
    recorder.start();
    mediaRecorderRef.current = recorder;
    setIsRecordingAudio(true);
    setComposerStatus("Recording voice note. Tap the mic again to send it.");
  };

  const handleUtilityAction = async (action: string) => {
    if (action === "Voice note") {
      await startVoiceRecording();
      return;
    }
    if (action === "Upload file" || action === "Attach reference") {
      fileInputRef.current?.click();
      return;
    }
    if (action === "Create video") {
      videoInputRef.current?.click();
      return;
    }
    if (action === "Create image") {
      imageInputRef.current?.click();
      return;
    }
    if (action === "Screen share") {
      setIsScreenModalOpen(true);
      setComposerStatus("Choose how you want to share your screen.");
      return;
    }
    setDraft(`${action} request`);
    setComposerStatus(`${action} added to the composer. Press send when you're ready.`);
  };

  return (
    <>
      <Modal
        open={isScreenModalOpen}
        onClose={() => setIsScreenModalOpen(false)}
        title="Screen Share Setup"
        description="Pick what you want to share, then start the browser picker for live guidance."
        className="max-w-3xl border border-[#e6d8c8] bg-[linear-gradient(180deg,#fffaf4_0%,#fff 100%)]"
      >
        <div className="space-y-6">
          <div className="rounded-[28px] border border-[#ecdcc9] bg-[radial-gradient(circle_at_top_left,#fff3df,transparent_45%),#fff] p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#b1793e]">
                  Live Guidance
                </p>
                <h3 className="mt-2 text-2xl font-semibold text-[#1d1814]">
                  Share your screen with context, not chaos
                </h3>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-[#7e7368]">
                  NexusAI will help you review UI, explain flows, and guide your next step while you present the right view.
                </p>
              </div>
              <div className="rounded-3xl border border-[#f0d7bc] bg-[#fff6ea] px-4 py-3 text-sm font-medium text-[#9a6a32]">
                Privacy-first picker
              </div>
            </div>

            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {screenShareOptions.map((option) => {
                const active = option.id === selectedScreenShare;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSelectedScreenShare(option.id)}
                    className={`rounded-[24px] border px-4 py-4 text-left transition ${
                      active
                        ? "border-[var(--accent)] bg-[#fff4e8] shadow-[0_10px_24px_rgba(217,119,6,0.12)]"
                        : "border-[#e7dacb] bg-white hover:border-[#d9c6b1]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-base font-semibold text-[#1f1915]">{option.title}</p>
                      <span
                        className={`h-3 w-3 rounded-full ${
                          active ? "bg-[var(--accent)]" : "bg-[#ddd1c4]"
                        }`}
                      />
                    </div>
                    <p className="mt-3 text-sm leading-6 text-[#85796e]">{option.description}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-[1.3fr_0.9fr]">
            <div className="rounded-[24px] border border-[#eadccc] bg-white p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#9a8c7c]">
                What Happens Next
              </p>
              <div className="mt-4 space-y-3 text-sm text-[#6f655c]">
                <div className="rounded-2xl bg-[#faf6f0] px-4 py-3">1. Browser picker khulega aur aap screen, window, ya tab choose karenge.</div>
                <div className="rounded-2xl bg-[#faf6f0] px-4 py-3">2. Composer mein live-help draft auto-fill ho jayega.</div>
                <div className="rounded-2xl bg-[#faf6f0] px-4 py-3">3. Aap specific question bhej kar step-by-step guidance le sakte hain.</div>
              </div>
            </div>

            <div className="rounded-[24px] border border-[#eadccc] bg-white p-5">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-[#9a8c7c]">
                Share Options
              </p>
              <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-2xl border border-[#eadccc] bg-[#fbf7f1] px-4 py-4">
                <input
                  type="checkbox"
                  checked={shareSystemAudio}
                  onChange={(event) => setShareSystemAudio(event.target.checked)}
                  className="mt-1 h-4 w-4 accent-[var(--accent)]"
                />
                <span>
                  <span className="block font-semibold text-[#1f1915]">Include system audio</span>
                  <span className="mt-1 block text-sm leading-6 text-[#7f7367]">
                    Useful when you want help with videos, demos, or narrated walkthroughs.
                  </span>
                </span>
              </label>

              <div className="mt-4 rounded-2xl bg-[#fff6ea] px-4 py-4 text-sm leading-6 text-[#8a6230]">
                Tip: choose <strong>Browser Tab</strong> for website debugging and <strong>App Window</strong> for focused product reviews.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setIsScreenModalOpen(false)}>
              Cancel
            </Button>
            <Button type="button" onClick={() => void startScreenShare()} disabled={isStartingScreenShare}>
              {isStartingScreenShare ? "Starting..." : "Start Screen Share"}
            </Button>
          </div>
        </div>
      </Modal>

      <div className="grid min-h-[calc(100vh-92px)] grid-cols-1 overflow-hidden border border-[var(--border)] bg-[#f5f1ea] md:grid-cols-[245px_minmax(0,1fr)_255px]">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          try {
            await sendMediaFile(file, "image", draft.trim() || `Image input: ${file.name}`);
          } finally {
            event.target.value = "";
          }
        }}
      />
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.csv,.json,audio/*"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          const kind = file.type.startsWith("audio/") ? "audio" : "file";
          try {
            await sendMediaFile(file, kind, draft.trim() || `File input: ${file.name}`);
          } finally {
            event.target.value = "";
          }
        }}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/*"
        className="hidden"
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          try {
            await sendMediaFile(file, "video", draft.trim() || `Video input: ${file.name}`);
          } finally {
            event.target.value = "";
          }
        }}
      />

      <aside className="border-r border-[var(--border)] bg-[#fbf8f3]">
        <div className="h-full overflow-auto p-4">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.08em] text-[#8e8578]">Models</p>
          <input
            className="w-full rounded-xl border border-[#d9d1c6] bg-white px-4 py-3 text-sm outline-none placeholder:text-[#8f877c]"
            placeholder={`Search ${models.length} models...`}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          <div className="mt-4 space-y-2">
            {filteredModels.map((model) => {
              const active = model.modelId === activeModelId;
              return (
                <button
                  key={model.modelId}
                  type="button"
                  onClick={() => void switchModel(model.modelId)}
                  className={`w-full rounded-2xl px-3 py-3 text-left transition ${
                    active ? "bg-[#f6e9de]" : "bg-transparent hover:bg-white"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 flex h-8 w-8 items-center justify-center rounded-xl bg-[#eceaf8] text-xs font-semibold">
                      {model.lab.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-base font-semibold text-[#1e1a17]">{model.name}</p>
                      <p className="mt-1 text-xs text-[#8d8478]">
                        <span className="mr-1 inline-block h-2 w-2 rounded-full bg-green-500" />
                        {model.lab}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </aside>

      <section className="flex min-h-[calc(100vh-92px)] flex-col">
        <div className="flex-1 overflow-auto px-6 py-8">
          <div className="flex items-start justify-between gap-4">
            <div />
            <div className="ml-auto flex items-center gap-3">
              <button
                type="button"
                onClick={() => void submit("Create an image for me")}
                className="rounded-2xl bg-[var(--accent)] px-5 py-4 text-sm font-semibold text-white"
              >
                Create an image for me
              </button>
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--accent)] font-semibold text-white">
                U
              </div>
            </div>
          </div>

          <div className="mx-auto mt-4 max-w-4xl space-y-4">
            <div className="flex items-start gap-4">
              <div className="mt-1 flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(217,119,6,0.3)] bg-[#fff8f0] text-[var(--accent)]">
                ?
              </div>
              <div className="max-w-xl rounded-[22px] border border-[var(--border)] bg-white px-5 py-4 shadow-[0_8px_20px_rgba(15,23,42,0.04)]">
                <p className="text-[1.05rem] leading-8 text-[#1c1917]">
                  Great choice! <strong>&ldquo;Create an image for me&rdquo;</strong> - I can already think of some excellent models for that.
                </p>
                <p className="mt-6 text-[1.05rem] text-[#1c1917]">Now, quick question:</p>
              </div>
            </div>

            <div className="ml-10 max-w-[540px] rounded-[26px] border border-[#d8cec2] bg-white px-5 py-6 shadow-[0_12px_32px_rgba(15,23,42,0.05)]">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#f2c9ad] bg-[#fff4eb] px-4 py-2 text-xs font-semibold uppercase tracking-[0.08em] text-[var(--accent)]">
                ? Who it&apos;s for
              </div>
              <h2 className="mt-4 text-[1.85rem] font-semibold tracking-[-0.03em] text-[#191614]">Who will be using this AI?</h2>
              <p className="mt-1 text-sm text-[#9b9084]">This helps match the right tool style</p>

              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                {guidedAudience.map(([title, subtitle, icon]) => {
                  const active = selectedAudience === title;
                  return (
                    <button
                      key={title}
                      type="button"
                      onClick={() => setSelectedAudience(title)}
                      className={`flex items-center gap-3 rounded-2xl border px-4 py-4 text-left transition ${
                        active
                          ? "border-[var(--accent)] bg-[#fff6ee]"
                          : "border-[#d9d1c6] bg-[#faf7f2] hover:bg-white"
                      }`}
                    >
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-sm font-semibold shadow-[inset_0_0_0_1px_rgba(31,41,55,0.06)]">
                        {icon}
                      </div>
                      <div>
                        <p className="font-semibold text-[#1b1714]">{title}</p>
                        <p className="text-sm text-[#9a8f84]">{subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="mt-4 text-xs text-[#b0a598]">NexusAI Hub · guided setup</p>
            </div>

            {messages.length ? (
              <div className="ml-10 space-y-3">
                {messages.slice(-6).map((message) => (
                  <div
                    key={message.id}
                    className={`max-w-2xl rounded-[22px] border px-5 py-4 ${
                      message.role === "user"
                        ? "ml-auto border-[rgba(217,119,6,0.28)] bg-[#fff1e5]"
                        : message.role === "system"
                          ? "mx-auto border-[#e8ddd1] bg-[#f8f1e9] text-center"
                          : "border-[var(--border)] bg-white"
                    }`}
                  >
                    <p className="whitespace-pre-wrap text-[1rem] leading-8 text-[#1c1917]">{message.content}</p>
                    <MediaPreview message={message} />
                    <div className="mt-3 text-xs text-[#9b9084]">
                      {formatTime(message.timestamp)} · ~{message.tokens} tok
                    </div>
                  </div>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <div className="border-t border-[var(--border)] bg-[#fbf8f3] px-4 py-4">
          <div className="mx-auto max-w-6xl">
            <div className="rounded-[20px] border border-[#d9d1c6] bg-white">
              <textarea
                className="min-h-14 w-full resize-none bg-transparent px-5 py-4 text-base outline-none placeholder:text-[#8f877c]"
                placeholder="Describe your project, ask a question, or just say hi - I'm here to help..."
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
              />
              <div className="flex items-center justify-between gap-3 border-t border-[#eee5db] px-4 py-3">
                <div className="flex items-center gap-2 text-[#9e9589]">
                  {composerTools.map(([label, action, icon]) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => void handleUtilityAction(action)}
                      aria-label={label}
                      title={label}
                      className={`inline-flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-[#f4ede3] hover:text-[var(--accent)] ${
                        label === "Voice" && isRecordingAudio ? "bg-[#fff1e5] text-[var(--accent)]" : ""
                      }`}
                    >
                      <ComposerIcon action={icon} />
                    </button>
                  ))}
                </div>
                <div className="flex items-center gap-3">
                  <select
                    className="rounded-full border border-transparent bg-transparent px-2 py-1 text-sm text-[#a3917f] outline-none"
                    value={activeModelId}
                    onChange={(event) => void switchModel(event.target.value)}
                  >
                    {models.map((model) => (
                      <option key={model.modelId} value={model.modelId}>
                        {model.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => void submit(draft)}
                    className="flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-lg text-white disabled:opacity-40"
                    disabled={!draft.trim()}
                  >
                    <ComposerIcon action="send" />
                  </button>
                </div>
              </div>
            </div>

            <p className="mt-2 text-sm text-[#8f877c]">{composerStatus}</p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              {bottomTabs.map((tab, index) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setDraft(tab);
                    setComposerStatus("Prompt idea copied into the composer.");
                  }}
                  className={`rounded-full border px-4 py-2 text-sm ${
                    index === 0
                      ? "border-[#27211c] bg-[#27211c] text-white"
                      : "border-[#d9d1c6] bg-white text-[#5f554a]"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="mt-3 grid gap-x-10 gap-y-2 text-sm text-[#7e7368] md:grid-cols-2">
              {promptIdeas.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setDraft(item);
                    setComposerStatus("Prompt idea copied into the composer.");
                  }}
                  className="flex items-start gap-2 text-left"
                >
                  <span className="mt-1">•</span>
                  <span>{item}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <aside className="border-l border-[var(--border)] bg-[#fbf8f3]">
        <div className="h-full overflow-auto p-4">
          <p className="text-sm font-semibold uppercase tracking-[0.08em] text-[#8e8578]">Quick Actions</p>

          <div className="mt-4">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.06em] text-[#9a9083]">Navigation & Tools</p>
            <div className="space-y-2">
              {rightNav.map(([item, href]) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => router.push(href)}
                  className="w-full rounded-xl border border-[#ded5ca] bg-white px-4 py-3 text-left text-sm text-[#6d6358]"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.06em] text-[#9a9083]">Create & Generate</p>
            <div className="space-y-2">
              {createActions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => void submit(item)}
                  className="w-full rounded-xl border border-[#ded5ca] bg-white px-4 py-3 text-left text-sm text-[#6d6358]"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.06em] text-[#9a9083]">Analyze & Write</p>
            <div className="space-y-2">
              {analyzeActions.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => void submit(item)}
                  className="w-full rounded-xl border border-[#ded5ca] bg-white px-4 py-3 text-left text-sm text-[#6d6358]"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
      </aside>
      </div>
    </>
  );
}
