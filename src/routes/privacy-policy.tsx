import { createFileRoute, Link } from "@tanstack/react-router";

const POLICY_URL = "https://urpanjapakshi.lovable.app/privacy-policy";

export const Route = createFileRoute("/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy | Panchapakshi" },
      {
        name: "description",
        content:
          "Read how Panchapakshi handles birth details, place searches, visitor analytics, and cookies.",
      },
      { property: "og:title", content: "Privacy Policy | Panchapakshi" },
      {
        property: "og:description",
        content:
          "How Panchapakshi handles birth details, place searches, visitor analytics, and cookies.",
      },
      { property: "og:type", content: "article" },
      { property: "og:url", content: POLICY_URL },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "Privacy Policy | Panchapakshi" },
      {
        name: "twitter:description",
        content:
          "How Panchapakshi handles birth details, place searches, visitor analytics, and cookies.",
      },
    ],
    links: [{ rel: "canonical", href: POLICY_URL }],
  }),
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <p className="font-semibold">Panchapakshi</p>
          <Link
            to="/"
            className="text-sm font-semibold text-primary-foreground underline underline-offset-4 hover:opacity-80"
          >
            Back to the app
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="border-b border-border pb-6">
          <p className="text-sm font-semibold text-brand-deep">Panchapakshi</p>
          <h1 className="mt-2 text-3xl font-bold text-foreground">Privacy Policy</h1>
          <p className="mt-3 text-sm text-muted-foreground">Last updated: December 7, 2026</p>
        </div>

        <article className="divide-y divide-border">
          <section className="py-6">
            <h2 className="text-lg font-bold">About this policy</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              This policy explains how the Panchapakshi website at urpanjapakshi.lovable.app
              handles information when you use its birth-chart and Panchapakshi calculation
              features.
            </p>
          </section>

          <section className="py-6">
            <h2 className="text-lg font-bold">Information you enter</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              To calculate results, the app may process your name, gender, birth date, birth time,
              birth place, coordinates for a selected place, and the date you choose to view. We
              use these details to calculate the birth star and bird, horoscope information, and
              daily activity times.
            </p>
          </section>

          <section className="py-6">
            <h2 className="text-lg font-bold">How calculations are handled</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              When you submit the form, the details are sent to the app’s calculation service and
              used to return your results. The app does not require an account, create a profile,
              save a calculation history, or write your form details to browser storage. Your
              entered details remain in the open page while you use it; refreshing or leaving the
              page clears that page state.
            </p>
          </section>

          <section className="py-6">
            <h2 className="text-lg font-bold">Services used by the app</h2>
            <ul className="mt-3 space-y-3 text-sm leading-7 text-muted-foreground">
              <li>
                <span className="font-semibold text-foreground">Place search:</span> Place
                suggestions may send the place text you type to Nominatim, a service operated by
                the OpenStreetMap Foundation. If you do not select a place suggestion, the
                calculation service may send the place name to Nominatim to look up coordinates.
                See the{" "}
                <a
                  href="https://osmfoundation.org/wiki/Privacy_Policy"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-primary underline underline-offset-4"
                >
                  OpenStreetMap Foundation privacy policy
                </a>
                .
              </li>
              <li>
                <span className="font-semibold text-foreground">Tamil fonts:</span> The site
                requests fonts from Google Fonts. Google may receive technical request information
                such as your IP address and browser details. See{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noreferrer"
                  className="font-semibold text-primary underline underline-offset-4"
                >
                  Google’s privacy policy
                </a>
                .
              </li>
              <li>
                <span className="font-semibold text-foreground">Advertising:</span> The site has
                an AdSense verification tag, but it does not currently load AdSense ads or
                advertising pixels.
              </li>
            </ul>
          </section>

          <section className="py-6">
            <h2 className="text-lg font-bold">Visitor analytics</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              The published site uses Lovable visitor analytics. It records pages visited, where
              visitors came from, their country, browser, operating system and device type, time
              on page, page speed, errors, and clicks on buttons and links. Lovable’s analytics
              uses no cookies, stores nothing on your device, does not keep IP addresses, and does
              not identify visitors. Lovable collects this data for us.{" "}
              <a
                href="https://lovable.dev/privacy"
                target="_blank"
                rel="noreferrer"
                className="font-semibold text-primary underline underline-offset-4"
              >
                Lovable’s privacy policy
              </a>{" "}
              explains how it handles the data. App error reports may also be sent to Lovable and
              are included in the errors described above.
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              We record clicks and other actions for every visitor, unless your browser sends a
              Global Privacy Control signal. We count basic visit statistics for every visitor:
              pages visited, time on page, page speed and errors. This uses no cookies and doesn’t
              identify you. Detailed analytics data is kept for 90 days and daily summaries for a
              year.
            </p>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Analytics rules differ by country, so check with someone who knows the rules where
              your visitors are.
            </p>
          </section>

          <section className="py-6">
            <h2 className="text-lg font-bold">Cookies</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              Our hosting provider sets one strictly necessary cookie. It makes sure every page
              you load comes from the same version of the site. It holds no information about you
              and expires within 7 days. Lovable analytics itself uses no cookies, and the app
              does not use cookies to save your birth details.
            </p>
          </section>

          <section className="py-6">
            <h2 className="text-lg font-bold">Your choices and contact</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              You can choose not to submit personal details and can clear the form by refreshing or
              closing the page. Your browser’s Global Privacy Control signal prevents clicks and
              other actions from being recorded by Lovable analytics. To ask a privacy question,
              contact us at{" "}
              <a
                href="mailto:ursoftdesign@gmail.com"
                className="font-semibold text-primary underline underline-offset-4"
              >
                ursoftdesign@gmail.com
              </a>
              .
            </p>
          </section>

          <section className="py-6">
            <h2 className="text-lg font-bold">Policy updates</h2>
            <p className="mt-3 text-sm leading-7 text-muted-foreground">
              We may update this policy when the app or its data practices change. The latest
              version and its effective date will appear on this page.
            </p>
          </section>
        </article>

        <div className="border-t border-border pt-5">
          <Link
            to="/"
            className="text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary/80"
          >
            Return to Panchapakshi
          </Link>
        </div>
      </main>
    </div>
  );
}