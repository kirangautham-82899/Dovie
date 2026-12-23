import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign in to your daily planner and habit tracker",
  description: "Sign in to Dovie to pick up where you left off: today's plan, habits and streaks, spending and bills, mood check-ins and your private journal, all in one place.",
  alternates: { canonical: "/login" },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
