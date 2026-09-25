import PolicyPage, { CONTACT_EMAIL } from "@/components/PolicyPage";

const ShippingPolicy = () => (
  <PolicyPage
    title="Shipping Policy"
    sections={[
      { heading: "Processing time", body: <p>Orders are processed within 1–3 business days. You'll get an email with tracking once your order ships.</p> },
      { heading: "Delivery times", body: <p>Standard delivery usually takes 5–10 business days after dispatch. Delivery estimates are shown at checkout.</p> },
      { heading: "Shipping costs", body: <p>Shipping costs are calculated at checkout based on your address and order weight.</p> },
      { heading: "International orders", body: <p>Customs duties and import taxes, where they apply, are the customer's responsibility.</p> },
      { heading: "Lost or delayed parcels", body: <p>If your tracking hasn't updated in 7 days, email <a className="underline text-foreground" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> and we'll look into it.</p> },
    ]}
  />
);

export default ShippingPolicy;
