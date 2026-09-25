import PolicyPage, { CONTACT_EMAIL } from "@/components/PolicyPage";

const TermsOfService = () => (
  <PolicyPage
    title="Terms of Service"
    sections={[
      {
        heading: "The agreement",
        body: (
          <p>By using this store you agree to these terms. If you don't agree, please don't use the store. We may update these terms from time to time; the version posted here applies.</p>
        ),
      },
      {
        heading: "Products and pricing",
        body: (
          <p>We work hard to show products accurately, but colors can vary by screen and we don't guarantee that descriptions or prices are error-free. If we make a pricing mistake on your order, we'll contact you before shipping and you can cancel for a full refund. We may change or discontinue products at any time.</p>
        ),
      },
      {
        heading: "Orders and payment",
        body: (
          <p>Payment is taken at checkout. All orders are subject to acceptance and stock availability — we can refuse or cancel an order (for example due to a stock error or suspected fraud) and will refund you in full if we do.</p>
        ),
      },
      {
        heading: "Shipping and risk",
        body: (
          <p>Delivery dates are estimates, not guarantees, and carrier delays are outside our control. See our Shipping Policy for details. Risk of loss passes to you on delivery to the address you provided.</p>
        ),
      },
      {
        heading: "Returns",
        body: (
          <p>Returns are governed by our Refund Policy: 30 days, unused, in original packaging. Personalized and final-sale items can't be returned.</p>
        ),
      },
      {
        heading: "Acceptable use",
        body: (
          <p>Don't misuse the store: no scraping, no interfering with the site, no fraudulent orders, and no using our content or images without permission. All content on this site belongs to us and is protected by intellectual property laws.</p>
        ),
      },
      {
        heading: "Limitation of liability",
        body: (
          <p>To the extent permitted by law, we're not liable for indirect or consequential damages arising from use of the store or products. Our total liability for any claim is limited to the amount you paid for the order in question.</p>
        ),
      },
      {
        heading: "Contact",
        body: (
          <p>Questions about these terms? Email <a className="underline text-foreground" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p>
        ),
      },
    ]}
  />
);

export default TermsOfService;
