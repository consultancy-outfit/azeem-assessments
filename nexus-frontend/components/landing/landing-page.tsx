"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { buildPendingMedia, savePendingMedia } from "@/utils/pendingMedia";

function ToolIcon({ action }: { action: string }) {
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

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" className={className}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="10" r="1.5" />
      <path d="M21 15 16.5 10.5 7 19" />
    </svg>
  );
}

const quickActions = [
  { title: "Create image", icon: "AI" },
  { title: "Generate audio", icon: "AU" },
  { title: "Create video", icon: "VD" },
  { title: "Create slides", icon: "SL" },
  { title: "Create infographs", icon: "IG" },
  { title: "Create quiz", icon: "QZ" },
  { title: "Write content", icon: "WR" },
  { title: "Analyse data", icon: "DT" },
  { title: "Code generation", icon: "CD" },
  { title: "Translate", icon: "TR" },
  { title: "Flashcards", icon: "FC" },
  { title: "Mind map", icon: "MM" },
];

export function LandingPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Type, speak, or attach something to start with NexusAI.");
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const mediaInputRef = useRef<HTMLInputElement | null>(null);
  const tools = useMemo(
    () => [
      { label: "Voice", action: "voice" },
      { label: "Video", action: "video" },
      { label: "Screen", action: "screen" },
      { label: "Attach", action: "attach" },
      { label: "Image", action: "image" },
    ],
    [],
  );

  const goToHub = (text: string) => {
    const params = new URLSearchParams();
    if (text.trim()) {
      params.set("q", text.trim());
    }
    router.push(`/hub${params.toString() ? `?${params.toString()}` : ""}`);
  };

  const submit = () => {
    if (!query.trim()) {
      setStatus("Add a prompt first so NexusAI can route you into the chat flow.");
      return;
    }
    setStatus("Taking you into the chat hub with your prompt.");
    goToHub(query);
  };

  const startVoiceCapture = () => {
    const speechApi =
      typeof window !== "undefined"
        ? ((window as Window & { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown })
            .SpeechRecognition ??
            (window as Window & { webkitSpeechRecognition?: unknown }).webkitSpeechRecognition)
        : null;

    if (!speechApi) {
      setStatus("Voice input is not supported in this browser. You can still type your prompt.");
      return;
    }

    const Recognition = speechApi as new () => {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
      onerror: ((event: { error: string }) => void) | null;
      start: () => void;
    };

    const recognition = new Recognition();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript ?? "";
      setQuery(transcript);
      setStatus("Voice captured. You can edit the text or go straight to chat.");
    };
    recognition.onerror = (event) => {
      setStatus(`Voice input could not start: ${event.error}.`);
    };
    setStatus("Listening for your voice input...");
    recognition.start();
  };

  const handleTool = (action: string) => {
    if (action === "voice") {
      startVoiceCapture();
      return;
    }
    if (action === "image") {
      imageInputRef.current?.click();
      return;
    }
    if (action === "video" || action === "attach") {
      mediaInputRef.current?.click();
      return;
    }
    if (action === "screen") {
      setStatus("Screen capture continues inside the chat hub. Opening that flow now.");
      goToHub(query || "Help me with screen sharing and live guidance");
    }
  };

  const handleFileSelection = async (file: File | null) => {
    if (!file) {
      return;
    }
    const kind = file.type.startsWith("image/")
      ? "image"
      : file.type.startsWith("video/")
        ? "video"
        : file.type.startsWith("audio/")
          ? "audio"
          : "file";
    const nextQuery =
      kind === "image"
        ? `Please analyze this image: ${file.name}`
        : kind === "video"
          ? `Please analyze this video: ${file.name}`
          : `Use this file in the chat: ${file.name}`;

    const payload = await buildPendingMedia(file, kind, nextQuery);
    savePendingMedia(payload);
    setQuery(nextQuery);
    setStatus(`${file.name} attached. Opening the chat hub with your ${kind} input.`);
    goToHub(nextQuery);
  };

  return (
    <div className="relative overflow-hidden px-4 py-8">
      <input
        ref={imageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(event) => {
          void handleFileSelection(event.target.files?.[0] ?? null);
          event.target.value = "";
        }}
      />
      <input
        ref={mediaInputRef}
        type="file"
        accept="video/*,audio/*,.pdf,.doc,.docx,.txt"
        className="hidden"
        onChange={(event) => {
          void handleFileSelection(event.target.files?.[0] ?? null);
          event.target.value = "";
        }}
      />

      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(rgba(180,131,84,0.16) 0.8px, transparent 0.8px)",
          backgroundSize: "22px 22px",
        }}
      />

      <section className="relative mx-auto flex max-w-6xl flex-col items-center pt-8 text-center md:pt-14">
        <div className="rounded-full border border-[var(--border)] bg-white px-5 py-2 text-sm font-medium text-[var(--muted)] shadow-[0_10px_30px_rgba(15,23,42,0.06)]">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-green-500" />
          347 models live · Updated daily
        </div>

        <h1 className="mt-10 max-w-5xl text-5xl font-semibold leading-[0.95] tracking-[-0.06em] text-[#171717] md:text-7xl lg:text-[6.6rem]">
          Find your perfect
          <br />
          <span className="text-[var(--accent)]">AI model</span>
          <br />
          with guided
          <br />
          discovery
        </h1>

        <p className="mt-8 max-w-2xl text-lg leading-8 text-[var(--muted)]">
          You don&apos;t need to know anything about AI to get started. Just click the box below,
          we&apos;ll do the rest together.
        </p>

        <div className="mt-10 flex w-full max-w-3xl items-center gap-3 rounded-full border border-[rgba(31,41,55,0.12)] bg-white px-5 py-4 shadow-[0_20px_45px_rgba(15,23,42,0.08)]">
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                submit();
              }
            }}
            placeholder="Click here and type anything — or just say hi"
            className="min-w-0 flex-1 bg-transparent text-base text-[var(--muted)] outline-none"
          />
          <div className="hidden items-center gap-2 text-[var(--muted)] md:flex">
            {tools.map((tool) => (
              <button
                key={tool.action}
                type="button"
                onClick={() => handleTool(tool.action)}
                aria-label={tool.label}
                title={tool.label}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[var(--muted)] transition hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
              >
                <ToolIcon action={tool.action} />
              </button>
            ))}
            <span className="h-6 w-px bg-[var(--border)]" />
          </div>
          <button
            type="button"
            onClick={submit}
            className="inline-flex shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-strong))] px-6 py-3 text-sm font-semibold text-white shadow-[0_14px_28px_rgba(180,83,9,0.22)] transition hover:translate-y-[-1px]"
          >
            Let&apos;s go
          </button>
        </div>

        <p className="mt-3 text-sm text-[var(--muted)]">{status}</p>

        <div className="mt-8 grid w-full max-w-5xl grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-6">
          {quickActions.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => {
                setQuery(item.title);
                setStatus(`${item.title} selected. Opening the chat hub.`);
                goToHub(item.title);
              }}
              className="rounded-[24px] border border-[rgba(31,41,55,0.1)] bg-white px-3 py-5 text-center shadow-[0_12px_28px_rgba(15,23,42,0.06)] transition hover:-translate-y-1 hover:shadow-[0_18px_38px_rgba(15,23,42,0.08)]"
            >
              <div className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-sm font-semibold text-[var(--accent)]">
                {item.icon}
              </div>
              <div className="mt-3 text-sm font-semibold leading-5 text-[#171717]">{item.title}</div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

