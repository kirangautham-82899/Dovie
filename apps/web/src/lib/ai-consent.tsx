"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import { Sparkles } from "lucide-react";
import { Modal } from "@/components/modal";
import { Button } from "@/components/ui/button";

// Ask Dovie sends totals and labels to Google Gemini or Anthropic Claude. App
// Store guideline 5.1.2(i) (and plain fairness) asks for explicit permission
// before personal data goes to a third-party AI, so the first press of any
// Ask Dovie button asks once. Settings can take it back (DataSection).

const KEY = "dovie-ai-consent";
const listeners = new Set<() => void>();

function read() {
  try {
    return localStorage.getItem(KEY) === "yes";
  } catch {
    return false;
  }
}

function write(on: boolean) {
  try {
    if (on) localStorage.setItem(KEY, "yes");
    else localStorage.removeItem(KEY);
  } catch {
    // Storage blocked: the question is simply asked again next time.
  }
  listeners.forEach((l) => l());
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Whether Ask Dovie may send summaries to the AI service on this device. */
export function useAiAllowed() {
  return useSyncExternalStore(subscribe, read, () => false);
}

export const revokeAiConsent = () => write(false);

/**
 * `guard(action)` runs the action straight away once permission was given,
 * otherwise asks first. Render `dialog` somewhere in the component.
 */
export function useAiConsent() {
  const [open, setOpen] = useState(false);
  const pending = useRef<(() => void) | null>(null);

  function guard(action: () => void) {
    if (read()) return action();
    pending.current = action;
    setOpen(true);
  }

  function answer(allow: boolean) {
    setOpen(false);
    const action = pending.current;
    pending.current = null;
    if (allow) {
      write(true);
      action?.();
    }
  }

  const dialog = (
    <Modal open={open} title="Ask an AI service?" onClose={() => answer(false)}>
      <div className="space-y-3 text-sm text-muted-foreground">
        <p>
          To answer, Dovie sends a short summary of the numbers on this screen (totals, category names and goal
          titles) to <strong className="font-semibold text-foreground">Google Gemini or Anthropic Claude</strong>.
        </p>
        <p>
          Expense notes, task notes and journal pages are never sent. Nothing is sent until you press an Ask Dovie
          button, and you can turn this off any time in Settings.
        </p>
      </div>
      <div className="mt-6 flex flex-wrap justify-end gap-2">
        <Button variant="outline" onClick={() => answer(false)}>
          Not now
        </Button>
        <Button onClick={() => answer(true)}>
          <Sparkles /> Allow and ask
        </Button>
      </div>
    </Modal>
  );

  return { guard, dialog };
}
