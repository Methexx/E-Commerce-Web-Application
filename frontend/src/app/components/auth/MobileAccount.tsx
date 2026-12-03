"use client";

import React from "react";
import { SheetClose } from "@/app/components/ui/sheet";
import { useAuth } from "@/context/AuthContext";

/** Account entries at the bottom of the mobile menu. */
const MobileAccount = () => {
  const { user, openAuth, logout } = useAuth();

  return (
    <div className="mt-6 pt-6 border-t border-black/10 flex flex-col items-start gap-4">
      {user ? (
        <>
          <p className="text-sm text-black/60">
            Signed in as <span className="text-black font-medium">{user.name}</span>
          </p>
          <SheetClose asChild>
            <button type="button" onClick={() => openAuth("profile")}>
              My profile
            </button>
          </SheetClose>
          <SheetClose asChild>
            <button type="button" className="text-discount" onClick={() => void logout()}>
              Sign out
            </button>
          </SheetClose>
        </>
      ) : (
        <>
          <SheetClose asChild>
            <button type="button" onClick={() => openAuth("login")}>
              Log in
            </button>
          </SheetClose>
          <SheetClose asChild>
            <button
              type="button"
              className="w-full h-11 rounded-full bg-black text-white"
              onClick={() => openAuth("register")}
            >
              Register
            </button>
          </SheetClose>
        </>
      )}
    </div>
  );
};

export default MobileAccount;
