"use client";

import { useClerk, useUser } from "@clerk/nextjs";
import { createContext, type ReactNode, useContext } from "react";
import { ProfilePicker } from "./profile-picker";

type Profile = { id: string; name: string; initials: string; color: string };

const ProfileContext = createContext<{
  profile: Profile;
  switchProfile: () => void;
} | null>(null);

const colors = ["#87bdf3", "#e6ad81", "#b8a6ed", "#8fd3b6", "#f0a3b5"];

export function ProfileGate({ children }: { children: ReactNode }) {
  const { isLoaded, isSignedIn, user } = useUser();
  const { signOut } = useClerk();

  if (!isLoaded) {
    return <p className="cinema-loading" role="status">Ачаалж байна…</p>;
  }

  if (!isSignedIn) {
    return <ProfilePicker />;
  }

  const name = user.fullName || user.username || user.primaryEmailAddress?.emailAddress || "Хэрэглэгч";
  const hash = [...user.id].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const profile: Profile = {
    id: user.id,
    name,
    initials: name.trim().charAt(0).toUpperCase(),
    color: colors[hash % colors.length],
  };

  return (
    <ProfileContext.Provider value={{ profile, switchProfile: () => void signOut() }}>
      {children}
    </ProfileContext.Provider>
  );
}

export function useProfile() {
  const context = useContext(ProfileContext);
  if (!context) throw new Error("Catalog requires a signed-in user");
  return context;
}
