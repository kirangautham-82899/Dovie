import Link from "next/link";
import { Contact, LegalPage } from "@/components/legal-page";

// A public page on how to delete a Dovie account. Google Play asks for this
// link (Data safety > "Delete account URL"), reachable without the app.
export const metadata = {
  title: "How to delete your account and your data",
  description: "How to delete your Dovie account and data, from Settings in the app or by asking us. See what is removed at once, how long a request takes and what is kept.",
  alternates: { canonical: "/delete-account" },
};

const contact = <Contact fallback="the support email listed in the app store listing" />;

export default function DeleteAccountPage() {
  return (
    <LegalPage
      eyebrow="Dovie · account deletion"
      title="Delete your account."
      intro="You can delete your Dovie account and everything in it at any time, from the app or by asking us."
      sections={[
        {
          heading: "In the app (straight away)",
          body: (
            <ol className="list-decimal space-y-1 pl-5">
              <li>
                Sign in and open <Link href="/settings#danger" className="font-semibold text-foreground underline">Settings</Link>.
              </li>
              <li>Scroll to the end and choose <strong className="font-semibold text-foreground">Delete my account</strong>.</li>
              <li>Confirm with <strong className="font-semibold text-foreground">Delete account and data</strong>.</li>
            </ol>
          ),
        },
        {
          heading: "Without the app",
          body: (
            <p>
              Write to {contact} from the email you sign in with and ask for your account to be deleted. It is done
              within 30 days, usually much sooner, and you get a reply when it is.
            </p>
          ),
        },
        {
          heading: "What is deleted",
          body: (
            <p>
              Your sign-in and every record on your account: profile, plans and tasks, habits, goals, workouts and routes,
              wellness, cycle and diet logs, money entries, journal pages and settings. This happens at once and cannot be
              undone, so download your data from Settings first if you want a copy.
            </p>
          ),
        },
        {
          heading: "What is kept",
          body: (
            <p>
              Nothing on your account. Copies inside the database host&apos;s routine backups expire on their normal
              schedule, and error reports (which have names, emails and personal text removed) expire under their usual
              retention. Emails already sent to you are not recalled.
            </p>
          ),
        },
      ]}
    />
  );
}
