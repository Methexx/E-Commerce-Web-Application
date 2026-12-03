"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { integralCF } from "@/app/fonts";
import { useAuth } from "@/context/AuthContext";
import { AuthError } from "@/services/auth";
import { cn } from "@/lib/utils";
import { validateConfirm, validateNewPassword } from "@/lib/validation";
import { FormShell, PasswordField, SubmitButton } from "./fields";

type Errors = { password?: string | null; confirm?: string | null };

const ResetPasswordForm = () => {
  const token = useSearchParams().get("token") ?? "";
  const { resetPassword, openAuth, user } = useAuth();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [linkError, setLinkError] = useState("");
  const [formError, setFormError] = useState("");
  const [shake, setShake] = useState(0);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const found: Errors = {
      password: validateNewPassword(password),
      confirm: validateConfirm(password, confirm),
    };
    setErrors(found);
    if (found.password || found.confirm) {
      setShake((count) => count + 1);
      return;
    }

    setLoading(true);
    try {
      await resetPassword(token, password);
      setDone(true);
    } catch (error) {
      if (error instanceof AuthError && error.field === "token") {
        setLinkError(error.message);
      } else if (error instanceof AuthError && error.field === "password") {
        setErrors({ password: error.message });
        setShake((count) => count + 1);
      } else {
        setFormError(
          error instanceof AuthError ? error.message : "Something went wrong. Please try again.",
        );
        setShake((count) => count + 1);
      }
    } finally {
      setLoading(false);
    }
  };

  const heading = (title: string, text: string) => (
    <div className="mb-6">
      <p className={cn(integralCF.className, "text-2xl mb-4")}>SHOP.CO</p>
      <h1 className="text-2xl md:text-[28px] font-bold">{title}</h1>
      <p className="text-sm text-black/60 mt-1">{text}</p>
    </div>
  );

  let content: React.ReactNode;
  if (!token || linkError) {
    content = (
      <>
        {heading("Link not valid", linkError || "This reset link is missing its token.")}
        <button
          type="button"
          onClick={() => openAuth("forgot")}
          className="w-full h-[52px] rounded-full bg-black text-white font-medium hover:bg-black/80 transition-all"
        >
          Request a new link
        </button>
      </>
    );
  } else if (done) {
    content = (
      <div className="py-6 text-center" role="status">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 260, damping: 18 }}
          className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-success text-white"
        >
          <svg
            viewBox="0 0 24 24"
            width="40"
            height="40"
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
              transition={{ duration: 0.45, delay: 0.2 }}
            />
          </svg>
        </motion.div>
        <h1 className="text-2xl font-bold">Password updated</h1>
        <p className="text-sm text-black/60 mt-1 mb-6">
          {user
            ? "Your new password is ready to use."
            : "You can now log in with your new password."}
        </p>
        <button
          type="button"
          onClick={() => openAuth(user ? "profile" : "login")}
          className="w-full h-[52px] rounded-full bg-black text-white font-medium hover:bg-black/80 transition-all"
        >
          {user ? "Back to profile" : "Log in"}
        </button>
      </div>
    );
  } else {
    content = (
      <>
        {heading("Create a new password", "Choose a strong password you have not used before.")}
        <FormShell shake={shake} onSubmit={submit}>
          <PasswordField
            label="New password"
            value={password}
            autoComplete="new-password"
            placeholder="Create a password"
            showRules
            error={errors.password}
            onValueChange={setPassword}
          />
          <PasswordField
            label="Confirm password"
            value={confirm}
            autoComplete="new-password"
            placeholder="Repeat your password"
            error={errors.confirm}
            onValueChange={setConfirm}
          />
          {formError && (
            <p role="alert" className="text-discount text-sm">
              {formError}
            </p>
          )}
          <SubmitButton loading={loading}>{loading ? "Saving..." : "Reset password"}</SubmitButton>
        </FormShell>
      </>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[480px] rounded-[20px] border border-black/10 p-6 sm:p-8">
      {content}
    </div>
  );
};

export default ResetPasswordForm;
