import PolicyPage, { CONTACT_EMAIL } from "@/components/PolicyPage";

const PrivacyPolicy = () => (
  <PolicyPage
    title="Privacy Policy"
    sections={[
      {
        heading: "What we collect",
        body: (
          <>
            <p>When you shop with us we collect the information needed to run your order: your name, email address, shipping and billing addresses, and what you bought. Payment details are processed securely by our payment provider — we never see or store your full card number.</p>
            <p>We also collect basic usage data (pages visited, device and browser type) to understand how the store is used and to improve it.</p>
          </>
        ),
      },
      {
        heading: "How we use it",
        body: (
          <ul className="list-disc list-inside space-y-1">
            <li>Processing and delivering your orders</li>
            <li>Answering your questions and providing support</li>
            <li>Sending order updates and, if you sign up, our newsletter</li>
            <li>Preventing fraud and keeping the store secure</li>
            <li>Meeting legal and tax obligations</li>
          </ul>
        ),
      },
      {
        heading: "Who we share it with",
        body: (
          <p>We never sell your personal information. We share it only with the services that run the store — our ecommerce platform, payment processor, and shipping carriers — and only as much as they need to do their job. We may also disclose information when required by law.</p>
        ),
      },
      {
        heading: "Cookies",
        body: (
          <p>We use cookies to keep your cart working, remember your preferences, and measure site traffic. You can disable cookies in your browser, but parts of the store (like the cart) may stop working.</p>
        ),
      },
      {
        heading: "Your rights",
        body: (
          <p>You can ask us at any time to see, correct, or delete the personal information we hold about you, or to unsubscribe from marketing emails. Email us at <a className="underline text-foreground" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we'll take care of it.</p>
        ),
      },
      {
        heading: "Data retention & security",
        body: (
          <p>We keep order records as long as required for accounting and legal purposes, and we use industry-standard security measures to protect your data. No internet service is 100% secure, but we work to protect your information.</p>
        ),
      },
      {
        heading: "Changes & contact",
        body: (
          <p>If we change this policy we'll post the update here with a new date. Questions about your privacy? Email <a className="underline text-foreground" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
        ),
      },
    ]}
  />
);

export default PrivacyPolicy;
