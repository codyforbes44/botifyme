import PolicyPage, { CONTACT_EMAIL } from "@/components/PolicyPage";

const Contact = () => (
  <PolicyPage
    title="Contact"
    sections={[
      {
        heading: "Email us",
        body: (
          <>
            <p>
              <a className="text-lg underline text-foreground" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
            <p>We reply within 1 business day. Please include your order number if you have one.</p>
          </>
        ),
      },
    ]}
  />
);

export default Contact;
