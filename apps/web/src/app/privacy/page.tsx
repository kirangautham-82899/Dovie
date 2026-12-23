import Link from "next/link";
import { Contact, LegalPage } from "@/components/legal-page";

export const metadata = {
  title: "Privacy notice: how your data is used and protected",
  description: "How Dovie collects, uses and protects your data, in plain language: no bank connections, no ads, a private journal, and export or deletion whenever you choose.",
  alternates: { canonical: "/privacy" },
};

const UPDATED = "28 November 2026";

export default function PrivacyPage() {
  return (
    <LegalPage
      eyebrow={`Dovie · privacy notice · updated ${UPDATED}`}
      title="Privacy, with care."
      intro="How Dovie collects, uses and protects your information, in plain language."
      sections={[
        {
          heading: "What Dovie stores",
          body: (
            <>
              <p>
                <strong>Your account:</strong> email, name, timezone, the preferences you choose, and how you sign in
                (email and password, or Google).
              </p>
              <p>
                <strong>The things you add:</strong> plans and time blocks, habits, goals and milestones, check-ins
                (mood, energy, sleep, water), focus sessions, journal pages, and money records (income, expenses, bills,
                budgets and savings goals).
              </p>
              <p>
                <strong>Health and location data, only if you use those features:</strong> workouts, including the GPS
                route of outdoor sessions you record, steps, heart rate and body measurements; meals; cycle (period) logs;
                and mind and mood logs. These are sensitive: routes, body measurements, meals, cycle logs and mind
                logs stay on your account and are never sent to AI services.
              </p>
              <p>
                Journal pages are saved as text on your account and can only be read while you are signed in. They are
                not end-to-end encrypted, so the people who run Dovie&apos;s database could technically reach them;
                Dovie does not read, sell or analyse them.
              </p>
            </>
          ),
        },
        {
          heading: "What Dovie never does",
          body: (
            <p>
              Dovie never connects to your bank, cards, SMS or messages, shows no ads, and never sells your data. Journal
              text, task titles and expense notes are never used for insights or sent to AI services.
            </p>
          ),
        },
        {
          heading: "AI insights",
          body: (
            <p>
              &ldquo;Ask Dovie&rdquo; is optional and only runs when you press it. It sends a short summary of numbers
              and labels (for example weekly totals and averages for plans, habits, sleep, mood, focus and movement; weekday
              names; spending category totals; bill names and goal titles)
              to an AI service, Google Gemini or Anthropic Claude, to write a few sentences back. Each panel says exactly
              what it sends before you press the button. The summary is not used to identify you, and you can simply not
              use the feature.
            </p>
          ),
        },
        {
          heading: "Error reports and visitor counts",
          body: (
            <>
              <p>
                When something breaks, Dovie may send an error report to Sentry: the kind of error, where in the code
                it happened, the page address without its query string, and your browser and device type. Before a report
                is sent, Dovie removes your account details, cookies and what was in the request, and blanks quoted text,
                email addresses and long numbers in the error message. It does not record your screen.
              </p>
              <p>
                To see which pages are used, Dovie uses Vercel Web Analytics. It sets no cookies and does not follow you
                across other sites. It counts page views with the page address (without its query string), the referring
                site, country, browser and device type.
              </p>
            </>
          ),
        },
        {
          heading: "Email reminders",
          body: (
            <p>
              If email bill reminders are offered and you turn them on in Settings, Dovie sends your sign-in address, bill
              names, amounts and due dates to Resend, an email service, to deliver them. They are off until you turn them
              on, and you can turn them off at any time.
            </p>
          ),
        },
        {
          heading: "Where your data lives",
          body: (
            <>
              <p>
                Data is stored in a Supabase Postgres database. Row-level security means each account can only reach its
                own rows, and two-step verification, when you turn it on, is enforced by the database too. Data is
                encrypted in transit (HTTPS) and at rest.
              </p>
              <p>
                The app is served by Vercel. Supabase, Vercel, Google (for Google sign-in and Gemini), Anthropic, Sentry
                (error reports) and Resend (email reminders) act as service providers on Dovie&apos;s behalf; their servers
                may be outside India.
              </p>
            </>
          ),
        },
        {
          heading: "Cookies and storage on your device",
          body: (
            <p>
              Dovie uses only the cookies it needs to keep you signed in. Your browser also keeps a few conveniences, such
              as your colour theme, calendar layers, cached screens for speed and your weekly reflections, which stay on
              that device. There are no advertising or tracking cookies.
            </p>
          ),
        },
        {
          heading: "Your choices",
          body: (
            <p>
              From Settings you can download everything Dovie holds about you as a JSON file, clear all your records,
              turn on two-step verification, sign out on every device, or delete your account entirely. Deleting your
              account removes your records and your sign-in straight away (
              <Link href="/delete-account" className="font-semibold text-foreground underline">
                how to delete your account
              </Link>
              ).
            </p>
          ),
        },
        {
          heading: "Age",
          body: <p>Dovie is currently for adults, 18 and over.</p>,
        },
        {
          heading: "Your rights in India",
          body: (
            <p>
              Dovie aims to follow India&apos;s Digital Personal Data Protection Act, 2023: you can access, correct and
              erase your data, and withdraw consent by deleting your account. For questions, requests or grievances,
              contact <Contact fallback="the support email in Dovie's app store listing" />. See{" "}
              <Link href="/data-requests" className="font-semibold text-foreground underline">
                how data requests and data breaches are handled
              </Link>
              .
            </p>
          ),
        },
      ]}
    />
  );
}
