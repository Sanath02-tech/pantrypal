"use client";

import { SettingsProvider } from "@/context/SettingsContext";
import { PantryProvider } from "@/context/PantryContext";

/** Wraps the app in every Context provider so any page can read shared state without prop drilling. */
export default function Providers({ children }) {
  return (
    <SettingsProvider>
      <PantryProvider>{children}</PantryProvider>
    </SettingsProvider>
  );
}
