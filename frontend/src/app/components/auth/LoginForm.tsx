"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AuthError } from "@/services/auth";
import { validateEmail } from "@/lib/validation";
import { FormShell, PasswordField, SubmitButton, TextField } from "./fields";

const LoginForm = ({ onSuccess }: { onSuccess: (message: string) => void }) => {
  const { login, setView, verifyEmail, resendVerification } = useAuth();
  const [verifying, setVerifying] = useState(false);
  const [code, setCode] = useState("");
  const [notice, setNotice] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string | null; password?: string | null }>({});
  const [formError, setFormError] = useState("");
  const [shake, setShake] = useState(0);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const found = {
      email: validateEmail(email),
      password: password ? null : "Please enter your password.",
    };
    setErrors(found);
    if (found.email || found.password) {
      setShake((count) => count + 1);
      return;
    }

    setLoading(true);
    try {
      await login(email, password, remember);
      onSuccess("Welcome back!");
    } catch (error) {
      if (error instanceof AuthError && error.status === 403) setVerifying(true);
      if (error instanceof AuthError && (error.field === "email" || error.field === "password")) {
        setErrors({ [error.field]: error.message });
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

  if (verifying)
    return (
      <FormShell
        shake={shake}
        onSubmit={async (event) => {
          event.preventDefault();
          setFormError("");
          setLoading(true);
          try {
            await verifyEmail(email, code);
            onSuccess("Welcome!");
          } catch (error) {
            setFormError(error instanceof Error ? error.message : "Could not verify your email.");
          } finally {
            setLoading(false);
          }
        }}
      >
        <p className="text-sm">Enter the code sent to {email}.</p>
        <TextField
          label="Verification code"
          value={code}
          autoComplete="one-time-code"
          maxLength={6}
          onValueChange={setCode}
        />
        {formError && (
          <p role="alert" className="text-discount text-sm">
            {formError}
          </p>
        )}
        {notice && (
          <p role="status" className="text-sm">
            {notice}
          </p>
        )}
        <SubmitButton loading={loading}>Verify email</SubmitButton>
        <button
          type="button"
          disabled={loading}
          className="text-sm underline"
          onClick={async () => {
            setLoading(true);
            setFormError("");
            try {
              await resendVerification(email);
              setNotice(
                "If verification is pending, a code will be sent. Please wait a minute between requests.",
              );
            } catch (error) {
              setFormError(error instanceof Error ? error.message : "Could not send code.");
            } finally {
              setLoading(false);
            }
          }}
        >
          Resend code
        </button>
        <button type="button" className="text-sm underline" onClick={() => setVerifying(false)}>
          Back to login
        </button>
      </FormShell>
    );

  return (
    <FormShell shake={shake} onSubmit={submit}>
      <TextField
        label="Email"
        type="email"
        value={email}
        autoComplete="email"
        placeholder="name@example.com"
        error={errors.email}
        onValueChange={setEmail}
      />
      <PasswordField
        label="Password"
        value={password}
        autoComplete="current-password"
        placeholder="Enter your password"
        error={errors.password}
        onValueChange={setPassword}
      />
      <div className="flex items-center justify-between text-sm">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="h-4 w-4 accent-black"
          />
          Remember me
        </label>
        <button
          type="button"
          onClick={() => setView("forgot")}
          className="text-black/60 underline hover:text-black"
        >
          Forgot password?
        </button>
      </div>
      {formError && (
        <p role="alert" className="text-discount text-sm">
          {formError}
        </p>
      )}
      <SubmitButton loading={loading}>{loading ? "Logging in..." : "Log in"}</SubmitButton>
    </FormShell>
  );
};

export default LoginForm;
