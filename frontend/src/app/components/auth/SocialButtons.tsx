"use client";

import React, { useState } from "react";
import { FcGoogle } from "react-icons/fc";
import { FaApple, FaFacebook } from "react-icons/fa6";
import { FiArrowLeft, FiUser } from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";
import { validateEmail, validateName } from "@/lib/validation";
import type { AuthProvider } from "@/services/auth";
import { TextField, SubmitButton } from "./fields";

type Provider = Exclude<AuthProvider, "password">;

const providers: { id: Provider; label: string; icon: React.ReactNode }[] = [
  { id: "google", label: "Google", icon: <FcGoogle className="text-xl" /> },
  { id: "facebook", label: "Facebook", icon: <FaFacebook className="text-xl text-[#1877F2]" /> },
  { id: "apple", label: "Apple", icon: <FaApple className="text-xl" /> },
];

/** Demo accounts shown in the simulated provider chooser. */
const demoAccounts: Record<Provider, { name: string; email: string }[]> = {
  google: [
    { name: "Alex Morgan", email: "alex.morgan@gmail.com" },
    { name: "Jamie Rivera", email: "jamie.rivera@gmail.com" },
  ],
  facebook: [{ name: "Alex Morgan", email: "alex.morgan@facebook.com" }],
  apple: [{ name: "Alex Morgan", email: "alex.morgan@icloud.com" }],
};

type SocialButtonsProps = {
  /** Called with the welcome message once a social sign-in succeeds. */
  onSuccess: (message: string) => void;
  /** Lets the parent hide the rest of the form while the chooser is open. */
  onChooserChange?: (open: boolean) => void;
};

const SocialButtons = ({ onSuccess, onChooserChange }: SocialButtonsProps) => {
  const { socialLogin } = useAuth();
  const [provider, setProvider] = useState<Provider | null>(null);
  const [custom, setCustom] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<{ name?: string | null; email?: string | null }>({});
  const [loading, setLoading] = useState<string | null>(null);

  const choose = (next: Provider | null) => {
    setProvider(next);
    setCustom(false);
    setErrors({});
    onChooserChange?.(next !== null);
  };

  const signIn = async (who: Provider, accountName: string, accountEmail: string) => {
    setLoading(accountEmail);
    try {
      await socialLogin(who, accountName, accountEmail);
      onSuccess(`Welcome, ${accountName.split(" ")[0]}!`);
    } finally {
      setLoading(null);
    }
  };

  const submitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const found = { name: validateName(name), email: validateEmail(email) };
    setErrors(found);
    if (found.name || found.email || !provider) return;
    void signIn(provider, name, email);
  };

  if (provider) {
    const label = providers.find((item) => item.id === provider)?.label;
    return (
      <div>
        <button
          type="button"
          onClick={() => choose(null)}
          className="flex items-center gap-2 text-sm text-black/60 hover:text-black mb-4"
        >
          <FiArrowLeft /> Back
        </button>
        <h3 className="font-bold text-lg mb-1">Choose a {label} account</h3>
        <p className="text-xs text-black/50 mb-4">
          Demo only: no real {label} sign-in happens and no data leaves this browser.
        </p>
        {!custom ? (
          <div className="space-y-2">
            {demoAccounts[provider].map((account) => (
              <button
                key={account.email}
                type="button"
                disabled={loading !== null}
                onClick={() => signIn(provider, account.name, account.email)}
                className="w-full flex items-center gap-3 rounded-full border border-black/10 px-4 py-3 text-left transition-colors hover:bg-surface-light disabled:opacity-60"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-white text-sm font-medium">
                  {account.name.charAt(0)}
                </span>
                <span className="min-w-0">
                  <span className="block font-medium leading-tight">{account.name}</span>
                  <span className="block text-sm text-black/60 truncate">{account.email}</span>
                </span>
                {loading === account.email && (
                  <span className="ml-auto h-4 w-4 rounded-full border-2 border-black/20 border-t-black animate-spin" />
                )}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setCustom(true)}
              className="w-full flex items-center gap-3 rounded-full border border-dashed border-black/20 px-4 py-3 text-left text-black/70 hover:bg-surface-light"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-surface-light">
                <FiUser />
              </span>
              Use another account
            </button>
          </div>
        ) : (
          <form onSubmit={submitCustom} noValidate className="space-y-4">
            <TextField
              label="Full name"
              value={name}
              autoComplete="name"
              error={errors.name}
              onValueChange={setName}
            />
            <TextField
              label="Email"
              type="email"
              value={email}
              autoComplete="email"
              error={errors.email}
              onValueChange={setEmail}
            />
            <SubmitButton loading={loading !== null}>Continue with {label}</SubmitButton>
          </form>
        )}
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-3 my-5" role="separator">
        <span className="h-px flex-1 bg-black/10" />
        <span className="text-sm text-black/50">or continue with</span>
        <span className="h-px flex-1 bg-black/10" />
      </div>
      <div className="grid grid-cols-3 gap-3">
        {providers.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-label={`Continue with ${item.label}`}
            onClick={() => choose(item.id)}
            className="flex h-12 items-center justify-center gap-2 rounded-full border border-black/10 text-sm font-medium transition-colors hover:bg-surface-light"
          >
            {item.icon}
            <span className="hidden sm:inline">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default SocialButtons;
