import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";

const emailSchema = z.string().trim().email().max(255);

// Signup UI only; connecting to Shopify Email happens once the store is claimed.
const NewsletterForm = () => {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setDone(true);
    toast.success("You're on the list.");
  };

  if (done) return <p className="text-primary text-sm font-bold uppercase tracking-widest">You're in. Watch your inbox.</p>;

  return (
    <form onSubmit={onSubmit} className="flex">
      <label htmlFor="newsletter-email" className="sr-only">Email address</label>
      <input
        id="newsletter-email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Your email"
        className="bg-surface-raised border-none px-4 py-3 text-sm outline-none focus:ring-1 focus:ring-primary w-full placeholder:text-muted-foreground"
      />
      <button className="bg-primary text-primary-foreground px-6 font-bold text-xs uppercase hover:bg-foreground transition-colors">Join</button>
    </form>
  );
};

export default NewsletterForm;
