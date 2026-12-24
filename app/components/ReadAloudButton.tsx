"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Square, Volume2 } from "lucide-react";

type Props = {
  text: string;
  localeCode: string;
  labelRead: string;
  labelStop: string;
  className?: string;
};

const emptySubscribe = () => () => {};
const getSpeechSupported = () => typeof window !== "undefined" && "speechSynthesis" in window;
const getServerSpeechSupported = () => false;

/**
 * Kid-friendly "Read to Me" button backed by the browser's Web Speech API.
 * Cancels cleanly when the reader turns to a new page or leaves the view.
 */
export function ReadAloudButton({
  text,
  localeCode,
  labelRead,
  labelStop,
  className = "",
}: Props) {
  const supported = useSyncExternalStore(
    emptySubscribe,
    getSpeechSupported,
    getServerSpeechSupported,
  );
  const [spokenText, setSpokenText] = useState<string | null>(null);
  const speaking = spokenText === text;

  useEffect(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    return () => {
      window.speechSynthesis.cancel();
    };
  }, [supported, text]);

  if (!supported) return null;

  const toggle = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpokenText(null);
      return;
    }
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = localeCode === "id" ? "id-ID" : localeCode === "en" ? "en-US" : localeCode;
    utterance.lang = targetLang;
    utterance.rate = 0.94;
    utterance.pitch = 1.02;

    const voices = synth.getVoices();
    const match =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ??
      voices.find((v) => v.lang.toLowerCase().startsWith(localeCode.toLowerCase()));
    if (match) utterance.voice = match;

    utterance.onend = () => setSpokenText((current) => (current === text ? null : current));
    utterance.onerror = () => setSpokenText((current) => (current === text ? null : current));
    setSpokenText(text);
    synth.speak(utterance);
  };

  return (
    <button
      type="button"
      className={`book-read-aloud ${speaking ? "speaking" : ""} ${className}`.trim()}
      onClick={toggle}
      aria-pressed={speaking}
      title={speaking ? labelStop : labelRead}
    >
      {speaking ? <Square size={14} fill="currentColor" aria-hidden /> : <Volume2 size={15} aria-hidden />}
      <span>{speaking ? labelStop : labelRead}</span>
    </button>
  );
}
