import PolicyPage, { CONTACT_EMAIL } from "@/components/PolicyPage";

const RefundPolicy = () => (
  <PolicyPage
    title="Refund Policy"
    sections={[
      { heading: "30-day returns", body: <p>You can return unused items in their original packaging within 30 days of delivery for a full refund of the item price.</p> },
      { heading: "How to start a return", body: <p>Email <a className="underline text-foreground" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> with your order number and the item you'd like to return. We'll reply with return instructions.</p> },
      { heading: "Damaged or wrong items", body: <p>If your order arrives damaged or incorrect, contact us within 7 days with a photo and we'll send a replacement or refund at no cost to you.</p> },
      { heading: "Refund timing", body: <p>Refunds are issued to the original payment method within 5–10 business days after we receive and inspect the return. Original shipping costs are non-refundable.</p> },
      { heading: "Non-returnable items", body: <p>Gift cards, personalised items, and final-sale items can't be returned.</p> },
    ]}
  />
);

export default RefundPolicy;
