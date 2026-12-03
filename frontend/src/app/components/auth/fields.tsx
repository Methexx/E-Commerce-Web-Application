"use client";

import React, { useId, useState } from "react";
import { motion } from "framer-motion";
import { FiCheck, FiEye, FiEyeOff } from "react-icons/fi";
import { cn } from "@/lib/utils";
import { passwordRules } from "@/lib/validation";

const inputClass =
  "w-full bg-surface-light rounded-full px-5 py-3.5 outline-none placeholder:text-black/40 transition-shadow focus:shadow-md focus:ring-1 focus:ring-black/20 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-discount";

type TextFieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> & {
  label: string;
  error?: string | null;
  onValueChange: (value: string) => void;
};

export const TextField = ({ label, error, onValueChange, className, ...props }: TextFieldProps) => {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="block text-sm text-black/60 mb-2">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(inputClass, className)}
        onChange={(e) => onValueChange(e.target.value)}
        {...props}
      />
      {error && (
        <p id={`${id}-error`} className="text-discount text-sm mt-1.5">
          {error}
        </p>
      )}
    </div>
  );
};

type PasswordFieldProps = {
  label: string;
  value: string;
  error?: string | null;
  autoComplete: string;
  placeholder?: string;
  showRules?: boolean;
  onValueChange: (value: string) => void;
};

export const PasswordField = ({
  label,
  value,
  error,
  autoComplete,
  placeholder,
  showRules = false,
  onValueChange,
}: PasswordFieldProps) => {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const rules = passwordRules(value);
  const passed = rules.filter((rule) => rule.passed).length;

  return (
    <div>
      <label htmlFor={id} className="block text-sm text-black/60 mb-2">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={cn(inputClass, "pr-12 [&::-ms-reveal]:hidden [&::-ms-clear]:hidden")}
          onChange={(e) => onValueChange(e.target.value)}
        />
        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-controls={id}
          onClick={() => setVisible((shown) => !shown)}
          className="absolute right-3 top-1/2 -translate-y-1/2 flex h-8 w-8 items-center justify-center rounded-full text-black/50 hover:text-black"
        >
          {visible ? <FiEye aria-hidden="true" /> : <FiEyeOff aria-hidden="true" />}
        </button>
      </div>
      {error && (
        <p id={`${id}-error`} className="text-discount text-sm mt-1.5">
          {error}
        </p>
      )}
      {showRules && value.length > 0 && (
        <div className="mt-3" aria-live="polite">
          <div className="flex gap-1.5 mb-2" aria-hidden="true">
            {rules.map((rule, index) => (
              <span
                key={rule.label}
                className={cn(
                  "h-1.5 flex-1 rounded-full transition-colors",
                  index < passed
                    ? passed === rules.length
                      ? "bg-success"
                      : "bg-rating"
                    : "bg-surface-light",
                )}
              />
            ))}
          </div>
          <ul className="space-y-1">
            {rules.map((rule) => (
              <li
                key={rule.label}
                className={cn(
                  "flex items-center gap-2 text-xs",
                  rule.passed ? "text-success" : "text-black/50",
                )}
              >
                <FiCheck className={cn("shrink-0", !rule.passed && "opacity-30")} />
                {rule.label}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

type FormShellProps = {
  shake: number;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  children: React.ReactNode;
};

/** A form that shakes each time `shake` increases (failed submit). */
export const FormShell = ({ shake, onSubmit, children }: FormShellProps) => (
  <motion.form
    key={shake}
    noValidate
    onSubmit={onSubmit}
    animate={shake ? { x: [0, -8, 8, -6, 6, 0] } : undefined}
    transition={{ duration: 0.4 }}
    className="space-y-4"
  >
    {children}
  </motion.form>
);

export const SubmitButton = ({
  loading,
  disabled = false,
  children,
}: {
  loading: boolean;
  disabled?: boolean;
  children: React.ReactNode;
}) => (
  <button
    type="submit"
    disabled={loading || disabled}
    className="w-full h-[52px] rounded-full bg-black text-white font-medium transition-all enabled:hover:bg-black/80 disabled:cursor-not-allowed disabled:opacity-70 flex items-center justify-center gap-2"
  >
    {loading && (
      <span
        aria-hidden="true"
        className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white animate-spin"
      />
    )}
    {children}
  </button>
);
