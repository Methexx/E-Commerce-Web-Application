"use client";

import { cn } from "@/lib/utils";
import { integralCF } from "@/app/fonts";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { subscribe } from "@/services/newsletter";

type Status = "idle" | "error" | "subscribed";

const validate = (email: string): string | null => {
  if (!email) return "Please fill in your email address first.";
  if (!email.includes("@") || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return "Please enter a valid email address that includes @, like name@example.com.";
  return null;
};

const NewsLetterSection = () => {
  const { user } = useAuth();
  const [typed, setTyped] = useState<string | null>(null);
  const email = typed ?? user?.email ?? "";
  const setEmail = setTyped;
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const [shake, setShake] = useState(0);
  const [sending, setSending] = useState(false);

  const fail = (message: string) => {
    setError(message);
    setStatus("error");
    setShake((count) => count + 1);
  };

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (status === "subscribed" || sending) return;

    const problem = validate(email.trim());
    if (problem) return fail(problem);

    setError("");
    setSending(true);
    try {
      await subscribe(email.trim());
      setStatus("subscribed");
      setTyped("");
    } catch (err) {
      fail(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  };

  const subscribed = status === "subscribed";

  return (
    <div className="relative grid grid-cols-1 md:grid-cols-2 py-9 md:py-11 px-6 md:px-16 max-w-frame mx-auto bg-black rounded-[20px]">
      <p
        className={cn([
          integralCF.className,
          "font-bold text-[32px] md:text-[40px] text-white mb-9 md:mb-0",
        ])}
      >
        STAY UP TO DATE ABOUT OUR LATEST OFFERS
      </p>
      <div className="flex items-center">
        <form onSubmit={onSubmit} noValidate className="flex flex-col w-full max-w-[349px] mx-auto">
          <motion.label
            key={shake}
            animate={shake ? { x: [0, -8, 8, -6, 6, 0] } : undefined}
            transition={{ duration: 0.4 }}
            className={cn(
              "flex items-center justify-center gap-3 bg-white mb-[14px] rounded-full px-4 py-3 cursor-text transition-shadow focus-within:shadow-lg",
              status === "error" && "ring-2 ring-red-500",
            )}
          >
            <Image
              priority
              src="/icons/envelope.svg"
              height={20}
              width={20}
              alt=""
              className="min-w-5 min-h-5"
            />
            <input
              type="email"
              name="email"
              value={email}
              disabled={subscribed}
              onChange={(e) => {
                setEmail(e.target.value);
                if (status === "error") setStatus("idle");
              }}
              aria-label="Email address"
              aria-invalid={status === "error"}
              autoComplete="email"
              placeholder="Enter your email address"
              className="field-sizing-content min-w-[8ch] max-w-full bg-transparent text-center outline-none placeholder:text-black/40 placeholder:text-sm sm:placeholder:text-base"
            />
          </motion.label>
          <motion.button
            type="submit"
            disabled={sending}
            aria-busy={sending}
            whileTap={{ scale: 0.97 }}
            animate={{
              backgroundColor: subscribed ? "var(--color-success)" : "var(--color-background)",
            }}
            className={cn(
              "text-sm sm:text-base font-medium h-12 rounded-full px-4 py-3 flex items-center justify-center gap-2",
              subscribed ? "text-white" : "text-black",
            )}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={subscribed ? "done" : "idle"}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2"
              >
                {subscribed ? (
                  <>
                    <svg
                      viewBox="0 0 24 24"
                      width="20"
                      height="20"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <motion.path
                        d="M5 13l4 4L19 7"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.4, delay: 0.1 }}
                      />
                    </svg>
                    Subscribed
                  </>
                ) : sending ? (
                  "Subscribing…"
                ) : (
                  "Subscribe to Newsletter"
                )}
              </motion.span>
            </AnimatePresence>
          </motion.button>
          <div role="status" aria-live="polite" className="min-h-5">
            <AnimatePresence>
              {status === "error" && (
                <motion.p
                  key="error"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-red-400 text-sm mt-3 text-center"
                >
                  {error}
                </motion.p>
              )}
              {subscribed && (
                <motion.p
                  key="ok"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="text-white text-sm mt-3 text-center"
                >
                  Thanks! Check your inbox for a welcome email.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewsLetterSection;
