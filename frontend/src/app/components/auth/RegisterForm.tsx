"use client";

import React, { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { AuthError } from "@/services/auth";
import {
  validateConfirm,
  validateEmail,
  validateName,
  validateNewPassword,
} from "@/lib/validation";
import { FormShell, PasswordField, SubmitButton, TextField } from "./fields";

type Errors = {
  name?: string | null;
  email?: string | null;
  password?: string | null;
  confirm?: string | null;
  terms?: string | null;
};

const RegisterForm = ({ onSuccess }: { onSuccess: (message: string) => void }) => {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [shake, setShake] = useState(0);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const found: Errors = {
      name: validateName(name),
      email: validateEmail(email),
      password: validateNewPassword(password),
      confirm: validateConfirm(password, confirm),
      terms: terms ? null : "Please accept the Terms & Privacy Policy to continue.",
    };
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      setShake((count) => count + 1);
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password);
      onSuccess(`Welcome, ${name.trim().split(" ")[0]}! Your account is ready.`);
    } catch (error) {
      if (
        error instanceof AuthError &&
        (error.field === "email" || error.field === "password" || error.field === "name")
      ) {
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
        label="Full name"
        value={name}
        autoComplete="name"
        placeholder="e.g. Jamie Rivera"
        maxLength={60}
        error={errors.name}
        onValueChange={setName}
      />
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
      <div>
        <label className="flex items-start gap-2 text-sm cursor-pointer select-none">
          <input
            type="checkbox"
            checked={terms}
            onChange={(e) => setTerms(e.target.checked)}
            aria-invalid={!!errors.terms}
            className="mt-0.5 h-4 w-4 accent-black"
          />
          <span className="text-black/70">
            I agree to the <span className="underline text-black">Terms &amp; Conditions</span> and{" "}
            <span className="underline text-black">Privacy Policy</span>.
          </span>
        </label>
        {errors.terms && <p className="text-discount text-sm mt-1.5">{errors.terms}</p>}
      </div>
      {formError && (
        <p role="alert" className="text-discount text-sm">
          {formError}
        </p>
      )}
      <SubmitButton loading={loading}>
        {loading ? "Creating account..." : "Create account"}
      </SubmitButton>
    </FormShell>
  );
};

export default RegisterForm;
