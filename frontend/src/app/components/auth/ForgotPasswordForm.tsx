"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { FiArrowLeft } from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { validateEmail } from "@/lib/validation";
import { FormShell, SubmitButton, TextField } from "./fields";

const ForgotPasswordForm = () => {
  const { forgotPassword, setView, user } = useAuth();
  const [email, setEmail] = useState(user?.email ?? "");
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validateEmail(email);
    setError(problem);
    if (problem) {
      setShake((count) => count + 1);
      return;
    }
    setLoading(true);
    try {
      await forgotPassword(email);
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setShake((count) => count + 1);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={() => setView(user ? "profile" : "login")}
        className="flex items-center gap-2 text-sm text-black/60 hover:text-black mb-4"
      >
        <FiArrowLeft /> {user ? "Back to profile" : "Back to log in"}
      </button>
      {sent ? (
        <div className="text-center py-4" role="status">
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success text-white"
          >
            <svg
              viewBox="0 0 24 24"
              width="32"
              height="32"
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
                transition={{ duration: 0.4, delay: 0.15 }}
              />
            </svg>
          </motion.div>
          <p className="font-bold text-lg mb-1">Check your inbox</p>
          <p className="text-sm text-black/60">
            If an account exists for <span className="text-black font-medium">{email.trim()}</span>,
            we have sent a link to reset your password.
          </p>
        </div>
      ) : (
        <FormShell shake={shake} onSubmit={submit}>
          <p className="text-sm text-black/60">
            Enter the email you registered with and we will send you a link to reset your password.
          </p>
          <TextField
            label="Email"
            type="email"
            value={email}
            autoComplete="email"
            placeholder="name@example.com"
            error={error}
            onValueChange={setEmail}
          />
          <SubmitButton loading={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </SubmitButton>
        </FormShell>
      )}
    </div>
  );
};

export default ForgotPasswordForm;
