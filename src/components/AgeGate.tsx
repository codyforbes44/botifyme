import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const KEY = "botify-age-ok";

const AgeGate = ({ children }: { children: React.ReactNode }) => {
  const [ok, setOk] = useState(() => typeof window !== "undefined" && localStorage.getItem(KEY) === "1");
  const navigate = useNavigate();

  if (ok) return <>{children}</>;
  return (
    <>
      <div aria-hidden className="blur-xl pointer-events-none select-none">{children}</div>
      <Dialog open>
        <DialogContent className="rounded-none [&>button]:hidden" onEscapeKeyDown={(e) => e.preventDefault()} onInteractOutside={(e) => e.preventDefault()}>
          <DialogTitle className="font-display text-2xl font-bold tracking-tighter uppercase">Are you 18 or older?</DialogTitle>
          <DialogDescription>This department includes items intended for adults.</DialogDescription>
          <div className="flex gap-3 pt-2">
            <Button className="flex-1 rounded-none font-bold uppercase tracking-widest" onClick={() => { localStorage.setItem(KEY, "1"); setOk(true); }}>
              Yes, I'm 18+
            </Button>
            <Button variant="outline" className="flex-1 rounded-none font-bold uppercase tracking-widest" onClick={() => navigate("/")}>
              No
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AgeGate;
