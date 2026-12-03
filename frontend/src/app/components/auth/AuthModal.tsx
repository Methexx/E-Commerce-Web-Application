"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/app/components/ui/dialog";
import { integralCF } from "@/app/fonts";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";
import { validateName } from "@/lib/validation";
import ForgotPasswordForm from "./ForgotPasswordForm";
import LoginForm from "./LoginForm";
import RegisterForm from "./RegisterForm";
import SocialButtons from "./SocialButtons";
import { FormShell, SubmitButton, TextField } from "./fields";

const copy = {
  login: { title: "Welcome back", text: "Log in to your SHOP.CO account." },
  register: { title: "Create account", text: "Join SHOP.CO and get 20% off your first order." },
  forgot: { title: "Reset password", text: "We will help you get back into your account." },
  profile: { title: "My profile", text: "Your SHOP.CO account details." },
} as const;

const Welcome = ({ message }: { message: string }) => (
  <div className="py-10 text-center" role="status">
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
    <p className="text-xl font-bold">{message}</p>
    <p className="text-sm text-black/60 mt-1">You are now signed in.</p>
  </div>
);

const Profile = ({ onClose }: { onClose: () => void }) => {
  const { user, updateName, logout } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!user) return null;

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const problem = validateName(name);
    setError(problem);
    if (problem) return;
    setLoading(true);
    await updateName(name);
    setLoading(false);
    setSaved(true);
  };

  return (
    <div>
      <div className="flex items-center gap-4 mb-6">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-black text-white text-2xl font-bold">
          {user.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="font-bold text-lg truncate">{user.name}</p>
          <p className="text-sm text-black/60 truncate">{user.email}</p>
          <p className="text-xs text-black/50 mt-0.5 capitalize">
            Signed in with {user.provider === "password" ? "email" : user.provider}
          </p>
        </div>
      </div>
      <FormShell shake={0} onSubmit={save}>
        <TextField
          label="Full name"
          value={name}
          autoComplete="name"
          maxLength={60}
          error={error}
          onValueChange={(value) => {
            setName(value);
            setSaved(false);
          }}
        />
        <SubmitButton loading={loading}>{saved ? "Saved ✓" : "Save changes"}</SubmitButton>
      </FormShell>
      <div className="grid grid-cols-2 gap-3 mt-4">
        <Link
          href="/cart"
          onClick={onClose}
          className="flex h-12 items-center justify-center rounded-full border border-black/10 text-sm font-medium hover:bg-surface-light"
        >
          My cart
        </Link>
        <button
          type="button"
          onClick={() => {
            logout();
            onClose();
          }}
          className="h-12 rounded-full border border-black/10 text-sm font-medium text-discount hover:bg-discount-background"
        >
          Sign out
        </button>
      </div>
    </div>
  );
};

const AuthModal = () => {
  const { open, view, setView, closeAuth, user } = useAuth();
  const [welcome, setWelcome] = useState<string | null>(null);
  const [chooser, setChooser] = useState(false);

  useEffect(() => {
    if (!open) {
      const timer = window.setTimeout(() => {
        setWelcome(null);
        setChooser(false);
      }, 200);
      return () => window.clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!welcome) return;
    const timer = window.setTimeout(closeAuth, 1600);
    return () => window.clearTimeout(timer);
  }, [welcome, closeAuth]);

  const current = user && view !== "profile" ? "profile" : view;
  const showTabs = current === "login" || current === "register";

  return (
    <Dialog open={open} onOpenChange={(next) => !next && closeAuth()}>
      <DialogContent aria-describedby="auth-description">
        {welcome ? (
          <>
            <DialogTitle className="sr-only">Signed in</DialogTitle>
            <DialogDescription className="sr-only">You are now signed in.</DialogDescription>
            <Welcome message={welcome} />
          </>
        ) : (
          <>
            <div className="mb-6 pr-8">
              <p className={cn(integralCF.className, "text-2xl mb-4")}>SHOP.CO</p>
              <DialogTitle className="text-2xl md:text-[28px]">{copy[current].title}</DialogTitle>
              <DialogDescription id="auth-description" className="mt-1">
                {copy[current].text}
              </DialogDescription>
            </div>

            {showTabs && !chooser && (
              <div
                role="tablist"
                aria-label="Account"
                className="relative grid grid-cols-2 rounded-full bg-surface-light p-1 mb-6"
              >
                {(["login", "register"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={current === tab}
                    onClick={() => setView(tab)}
                    className={cn(
                      "relative z-10 h-11 rounded-full text-sm font-medium transition-colors",
                      current === tab ? "text-white" : "text-black/60 hover:text-black",
                    )}
                  >
                    {current === tab && (
                      <motion.span
                        layoutId="auth-tab"
                        className="absolute inset-0 -z-10 rounded-full bg-black"
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      />
                    )}
                    {tab === "login" ? "Log in" : "Register"}
                  </button>
                ))}
              </div>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={current}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.18 }}
              >
                {current === "login" && (
                  <>
                    {!chooser && <LoginForm onSuccess={setWelcome} />}
                    <SocialButtons onSuccess={setWelcome} onChooserChange={setChooser} />
                    {!chooser && (
                      <p className="text-center text-sm text-black/60 mt-5">
                        New to SHOP.CO?{" "}
                        <button
                          type="button"
                          onClick={() => setView("register")}
                          className="text-black font-medium underline"
                        >
                          Create an account
                        </button>
                      </p>
                    )}
                  </>
                )}
                {current === "register" && (
                  <>
                    {!chooser && <RegisterForm onSuccess={setWelcome} />}
                    <SocialButtons onSuccess={setWelcome} onChooserChange={setChooser} />
                    {!chooser && (
                      <p className="text-center text-sm text-black/60 mt-5">
                        Already have an account?{" "}
                        <button
                          type="button"
                          onClick={() => setView("login")}
                          className="text-black font-medium underline"
                        >
                          Log in
                        </button>
                      </p>
                    )}
                  </>
                )}
                {current === "forgot" && <ForgotPasswordForm />}
                {current === "profile" && <Profile onClose={closeAuth} />}
              </motion.div>
            </AnimatePresence>

            {showTabs && !chooser && (
              <p className="text-center text-xs text-black/40 mt-5">
                Demo sign-in: accounts are stored only in this browser until the backend is
                connected.
              </p>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AuthModal;
