"use client";

import { StoreProvider } from "@/lib/store";
import { BottomNav } from "@/components/layout/BottomNav";
import { PageTransition } from "@/components/layout/PageTransition";
import { CelebrationOverlay } from "@/components/layout/CelebrationOverlay";
import { ServiceWorkerRegister } from "@/components/layout/ServiceWorkerRegister";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <StoreProvider>
      <PageTransition>{children}</PageTransition>
      <BottomNav />
      <CelebrationOverlay />
      <ServiceWorkerRegister />
    </StoreProvider>
  );
}
