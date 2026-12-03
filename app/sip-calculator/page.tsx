import type { Metadata } from "next";

import { KwDisclaimer, KwHero, KwLaunch, KwPage, Mark } from "@/components/keyword/kit";
import { SipTool } from "@/components/keyword/sip-tool";

export const metadata: Metadata = {
  alternates: { canonical: "/sip-calculator/" },
  title: "SIP calculator — what ₹100 a month could become",
  description:
    "Pick a monthly amount and the years. What you put in is exact; the value at the end is an illustration at a growth rate you choose, between 2% and 13% a year.",
};

export default function Page() {
  return (
    <KwPage>
      <KwHero keyword="SIP" title={<>The <Mark>SIP</Mark> calculator</>}>
        <p>
          Pick a monthly amount and the years. The first number is what you put in, and it is
          the only one that is certain. The rest is an illustration at a growth rate you
          choose.
        </p>
      </KwHero>
      <SipTool />
      <p className="text-muted-foreground font-heading text-xl italic">
        Built by the kid who never got the money.
      </p>
      <KwLaunch />
      <KwDisclaimer projections={true} />
    </KwPage>
  );
}
