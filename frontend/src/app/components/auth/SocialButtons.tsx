"use client";

import React, { useEffect, useRef, useState } from "react";
import { FaApple, FaFacebook } from "react-icons/fa6";
import { useAuth } from "@/context/AuthContext";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";
const GOOGLE_SCRIPT = "https://accounts.google.com/gsi/client";

type GoogleIdentity = {
  initialize: (config: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }) => void;
  renderButton: (element: HTMLElement, options: Record<string, string | number>) => void;
};

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } };
  }
}

let scriptPromise: Promise<void> | null = null;

/** Loads Google Identity Services once for the whole page. */
const loadGoogleScript = (): Promise<void> => {
  if (window.google?.accounts?.id) return Promise.resolve();
  scriptPromise ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = GOOGLE_SCRIPT;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null;
      reject(new Error("Could not load Google sign-in."));
    };
    document.head.appendChild(script);
  });
  return scriptPromise;
};

type SocialButtonsProps = {
  /** Called with the welcome message once sign-in succeeds. */
  onSuccess: (message: string) => void;
};

const comingSoon = [
  { id: "facebook", label: "Facebook", icon: <FaFacebook className="text-xl text-[#1877F2]" /> },
  { id: "apple", label: "Apple", icon: <FaApple className="text-xl" /> },
];

const SocialButtons = ({ onSuccess }: SocialButtonsProps) => {
  const { googleLogin } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  const handlers = useRef({ googleLogin, onSuccess });
  const [error, setError] = useState("");

  useEffect(() => {
    handlers.current = { googleLogin, onSuccess };
  });

  useEffect(() => {
    if (!GOOGLE_CLIENT_ID) return;
    let cancelled = false;
    loadGoogleScript()
      .then(() => {
        const container = containerRef.current;
        if (cancelled || !container || !window.google) return;
        window.google.accounts.id.initialize({
          client_id: GOOGLE_CLIENT_ID,
          callback: async ({ credential }) => {
            setError("");
            try {
              await handlers.current.googleLogin(credential);
              handlers.current.onSuccess("Welcome!");
            } catch (e) {
              setError(e instanceof Error ? e.message : "Google sign-in failed. Please try again.");
            }
          },
        });
        window.google.accounts.id.renderButton(container, {
          type: "standard",
          theme: "outline",
          size: "large",
          shape: "pill",
          text: "continue_with",
          logo_alignment: "center",
          width: Math.min(Math.round(container.offsetWidth) || 384, 400),
        });
      })
      .catch((e: Error) => !cancelled && setError(e.message));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div>
      <div className="flex items-center gap-3 my-5" role="separator">
        <span className="h-px flex-1 bg-black/10" />
        <span className="text-sm text-black/50">or continue with</span>
        <span className="h-px flex-1 bg-black/10" />
      </div>

      {GOOGLE_CLIENT_ID ? (
        <div ref={containerRef} className="flex min-h-[44px] w-full justify-center" />
      ) : (
        <button
          type="button"
          disabled
          className="flex h-12 w-full items-center justify-center rounded-full border border-black/10 text-sm font-medium opacity-60"
        >
          Continue with Google (not configured)
        </button>
      )}
      {error && (
        <p role="alert" className="text-discount text-sm mt-2 text-center">
          {error}
        </p>
      )}

      <div className="grid grid-cols-2 gap-3 mt-3">
        {comingSoon.map((item) => (
          <button
            key={item.id}
            type="button"
            disabled
            aria-label={`${item.label} sign-in is coming soon`}
            className="relative flex h-12 items-center justify-center gap-2 rounded-full border border-black/10 text-sm font-medium opacity-60"
          >
            {item.icon}
            {item.label}
            <span className="absolute -top-2 right-3 rounded-full bg-black px-2 py-0.5 text-[10px] text-white">
              Soon
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SocialButtons;
