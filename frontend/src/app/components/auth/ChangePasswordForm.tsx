"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AuthError } from "@/services/auth";
import { validateConfirm, validateNewPassword } from "@/lib/validation";
import { FormShell, PasswordField, SubmitButton } from "./fields";

type Errors = { current?: string | null; next?: string | null; confirm?: string | null };

/** Change the password, or set one for the first time when the account only uses Google. */
const ChangePasswordForm = () => {
  const { user, changePassword, setView } = useAuth();
  const hasPassword = user?.provider === "password";
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [done, setDone] = useState(false);
  const [shake, setShake] = useState(0);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setDone(false);
    const found: Errors = {
      current: hasPassword && !current ? "Please enter your current password." : null,
      next: validateNewPassword(next),
      confirm: validateConfirm(next, confirm),
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      setShake((count) => count + 1);
      return;
    }

    setLoading(true);
    try {
      await changePassword(current, next);
      setDone(true);
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (error) {
      if (error instanceof AuthError && error.field === "currentPassword") {
        setErrors({ current: error.message });
      } else if (error instanceof AuthError && error.field === "newPassword") {
        setErrors({ next: error.message });
      } else {
        setFormError(
          error instanceof AuthError ? error.message : "Something went wrong. Please try again.",
        );
      }
      setShake((count) => count + 1);
    } finally {
      setLoading(false);
    }
  };

  const title = hasPassword ? "Change password" : "Set a password";

  return (
    <div className="mt-6 border-t border-black/10 pt-5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between text-left font-medium"
      >
        {title}
        <span className="text-black/50 text-sm">{open ? "Hide" : "Show"}</span>
      </button>
      {done && (
        <p role="status" className="text-success text-sm font-medium mt-2">
          Your password has been updated.
        </p>
      )}
      {open && (
        <div className="mt-4">
          <FormShell shake={shake} onSubmit={submit}>
            {hasPassword && (
              <div>
                <PasswordField
                  label="Current password"
                  value={current}
                  autoComplete="current-password"
                  error={errors.current}
                  onValueChange={setCurrent}
                />
                <button
                  type="button"
                  onClick={() => setView("forgot")}
                  className="mt-2 text-sm text-black/60 underline hover:text-black"
                >
                  Forgot your password?
                </button>
              </div>
            )}
            <PasswordField
              label="New password"
              value={next}
              autoComplete="new-password"
              showRules
              error={errors.next}
              onValueChange={setNext}
            />
            <PasswordField
              label="Confirm new password"
              value={confirm}
              autoComplete="new-password"
              error={errors.confirm}
              onValueChange={setConfirm}
            />
            {formError && (
              <p role="alert" className="text-discount text-sm">
                {formError}
              </p>
            )}
            <SubmitButton loading={loading}>{loading ? "Saving..." : title}</SubmitButton>
          </FormShell>
        </div>
      )}
    </div>
  );
};

export default ChangePasswordForm;
