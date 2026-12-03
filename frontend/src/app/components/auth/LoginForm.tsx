"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AuthError } from "@/services/auth";
import { validateEmail } from "@/lib/validation";
import { FormShell, PasswordField, SubmitButton, TextField } from "./fields";

const LoginForm = ({ onSuccess }: { onSuccess: (message: string) => void }) => {
  const { login, setView } = useAuth();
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
