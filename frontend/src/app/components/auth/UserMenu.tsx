"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

const UserMenu = () => {
  const { user, openAuth, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (!user) {
    return (
      <button
        type="button"
        aria-label="Log in or register"
        className="tap-target relative p-1"
        onClick={() => openAuth("login")}
      >
        <Image
          priority
          src="/icons/user.svg"
          height={100}
          width={100}
          alt=""
          className="max-w-[22px] max-h-[22px]"
        />
      </button>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="tap-target relative flex h-8 w-8 items-center justify-center rounded-full bg-black text-white text-sm font-medium"
      >
        {user.name.charAt(0).toUpperCase()}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 top-11 z-30 w-64 rounded-[20px] border border-black/10 bg-white p-2 shadow-lg"
          >
            <div className="px-3 py-2 mb-1">
              <p className="font-bold truncate">{user.name}</p>
              <p className="text-sm text-black/60 truncate">{user.email}</p>
            </div>
            <hr className="border-t-black/10 mb-1" />
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                openAuth("profile");
              }}
              className="w-full rounded-full px-3 py-2.5 text-left text-sm hover:bg-surface-light"
            >
              My profile
            </button>
            <Link
              href="/cart"
              role="menuitem"
              onClick={() => setOpen(false)}
              className="block rounded-full px-3 py-2.5 text-sm hover:bg-surface-light"
            >
              My cart
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setOpen(false);
                void logout();
              }}
              className="w-full rounded-full px-3 py-2.5 text-left text-sm text-discount hover:bg-discount-background"
            >
              Sign out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserMenu;
