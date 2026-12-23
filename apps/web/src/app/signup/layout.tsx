import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create your free planner & habit tracker account",
  description:
    "Join Dovie free: a daily planner, to-do list, habit tracker, expense tracker and private journal in one gentle app for phone and web. No card needed.",
  alternates: { canonical: "/signup" },
};

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return children;
}
