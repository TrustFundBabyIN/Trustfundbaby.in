"use client";

/**
 * The SIP calculator (/sip-calculator).
 *
 * Adapted from the standalone calculator the social team built, rebuilt on the
 * site's own components so it carries the real brand, the site header and
 * footer, and the same maths as every other calculator here.
 *
 * Compliance, per AMFI Best Practices Guidelines Circular No. 109 / 2023-24
 * (1 Nov 2023), clause 9: a SIP/STP/SWP calculator may let the visitor pick the
 * return, but only across a range that starts at 2% and **does not exceed 13%**.
 * The ceiling here is 13% for that reason — do not raise it. Clause 5 also wants
 * the rate and its basis disclosed, which the note under the table does.
 *
 * The maths uses sipFutureValue() from lib/format — contributions at period
 * start, the same convention as the homepage calculator and the /cost tool.
 * The social team's file used an ordinary-annuity variant that runs about one
 * month of growth lower, so the two would have disagreed on screen.
 */

import { useMemo, useState } from "react";

import { formatINR, sipFutureValue } from "@/lib/format";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { Big, Control, Illustrative, Mark, Small } from "@/components/keyword/kit";

const CHIPS = [100, 500, 1000, 5000, 10000];

export function SipTool() {
  const [monthly, setMonthly] = useState(100);
  const [years, setYears] = useState(18);
  const [rate, setRate] = useState(12);

  const r = useMemo(() => {
    const months = years * 12;
    const put = monthly * months;
    const value = sipFutureValue(monthly, years, rate);
    const growth = value - put;
    const share = value > 0 ? (put / value) * 100 : 0;

    // Milestones up to the chosen horizon, plus the horizon itself.
    const stops = [...new Set([5, 10, 15, 20, 25, 30, years])]
      .filter((a) => a <= years)
      .sort((a, b) => a - b);

    return {
      months,
      put,
      value,
      growth,
      share,
      rows: stops.map((a) => ({
        years: a,
        put: monthly * a * 12,
        value: sipFutureValue(monthly, a, rate),
      })),
    };
  }, [monthly, years, rate]);

  return (
    <div className="flex flex-col gap-8">
      <Card>
        <CardContent className="flex flex-col gap-7">
          <div className="flex flex-col gap-3">
            <div className="flex items-baseline justify-between gap-4">
              <label htmlFor="sip-amount" className="text-sm text-muted-foreground">
                Every month, I put in (₹)
              </label>
              <span className="font-mono text-base font-medium tabular-nums">
                {formatINR(monthly)}
              </span>
            </div>
            <input
              id="sip-amount"
              type="number"
              min={100}
              step={100}
              value={monthly}
              inputMode="numeric"
              onChange={(e) => {
                const next = Math.max(0, Number(e.target.value) || 0);
                track("sip_amount", { amount: next });
                setMonthly(next);
              }}
              className="focus-visible:ring-ring/50 w-full rounded-xl border bg-background px-4 py-3 font-mono text-lg tabular-nums outline-none focus-visible:ring-3"
            />
            <div className="flex flex-wrap gap-2">
              {CHIPS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={c === monthly}
                  onClick={() => {
                    track("sip_amount", { amount: c, preset: true });
                    setMonthly(c);
                  }}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    c === monthly
                      ? "border-trust-blue bg-trust-blue text-paper"
                      : "bg-background hover:bg-muted"
                  )}
                >
                  {formatINR(c)}
                </button>
              ))}
            </div>
          </div>

          <Control
            label="For this many years"
            display={`${years} ${years === 1 ? "year" : "years"}`}
            value={years}
            min={1}
            max={30}
            step={1}
            minLabel="1 year"
            maxLabel="30 years"
            onChange={setYears}
          />

          <Control
            label="Assumed growth a year (you choose)"
            display={`${rate}%`}
            value={rate}
            min={2}
            max={13}
            step={0.5}
            minLabel="2%"
            maxLabel="13%"
            onChange={setRate}
          />
        </CardContent>
      </Card>

      <Card className="bg-trust-blue text-paper">
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <Small className="text-paper/70">You put in</Small>
            <Big>{formatINR(r.put)}</Big>
            <Small className="text-paper/70">
              {formatINR(monthly)} a month for {r.months} months. This part is certain.
            </Small>
          </div>

          <div className="flex flex-col gap-2">
            <div className="bg-paper/15 flex h-3.5 overflow-hidden rounded-full">
              <div
                className="bg-paper h-full transition-all duration-500 ease-out"
                style={{ width: `${r.share}%` }}
              />
              <div className="bg-growth-green h-full flex-1 transition-all duration-500 ease-out" />
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-paper/70">
              <span className="inline-flex items-center gap-1.5">
                <span className="bg-paper size-2.5 rounded-sm" /> You put in
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="bg-growth-green size-2.5 rounded-sm" /> Illustrative growth
              </span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="bg-paper/10 flex flex-col gap-1 rounded-xl p-4">
              <Small className="text-paper/70">You put in</Small>
              <p className="font-mono text-lg tabular-nums">{formatINR(r.put)}</p>
            </div>
            <div className="bg-paper/10 flex flex-col gap-1 rounded-xl p-4">
              <Small className="text-paper/70">Growth at {rate}%</Small>
              <p className="font-mono text-lg tabular-nums">{formatINR(r.growth)}</p>
            </div>
            <div className="bg-paper/10 flex flex-col gap-1 rounded-xl p-4">
              <Small className="text-paper/70">Illustrative value</Small>
              <p className="font-mono text-lg tabular-nums">{formatINR(r.value)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col gap-4">
          <table className="w-full border-collapse text-sm tabular-nums">
            <thead>
              <tr className="border-b">
                <th className="text-muted-foreground py-2 pr-3 text-left text-xs font-medium tracking-wide uppercase">
                  After
                </th>
                <th className="text-muted-foreground py-2 px-3 text-right text-xs font-medium tracking-wide uppercase">
                  You put in
                </th>
                <th className="text-muted-foreground py-2 pl-3 text-right text-xs font-medium tracking-wide uppercase">
                  At {rate}%
                </th>
              </tr>
            </thead>
            <tbody>
              {r.rows.map((row) => (
                <tr
                  key={row.years}
                  className={cn("border-b last:border-0", row.years === years && "font-medium")}
                >
                  <td
                    className={cn(
                      "py-3 pr-3",
                      row.years === years && "border-trust-blue border-l-2 pl-2"
                    )}
                  >
                    {row.years} {row.years === 1 ? "year" : "years"}
                  </td>
                  <td className="py-3 px-3 text-right">{formatINR(row.put)}</td>
                  <td className="py-3 pl-3 text-right">{formatINR(row.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="rounded-xl border border-growth-green/50 bg-growth-green/15 p-3 text-sm leading-snug">
            Assumes {rate}% a year, every year. Not a promise. Returns go up and down — some
            years more, some years less, some years negative. The real number can be higher or
            lower than this, and things will cost more later.
          </div>

          <Illustrative rate={rate} />

          <Small className="leading-snug">
            AMFI permits a calculator like this one to let you choose the rate across a range of
            2% to 13% a year, and no higher (Best Practices Guidelines Circular No. 109 /
            2023-24, clause 9). The upper end of that range comes from the mean of ten-year
            rolling returns between 1 June 2013 and 30 May 2023 — Nifty 50 12.93%, Sensex
            12.64%, 10-year G-Sec 7.20%. The rate you pick is your own assumption, not our
            forecast, and it is not tied to any scheme.
          </Small>
        </CardContent>
      </Card>

      <p className="text-muted-foreground text-sm">
        Not sure where to start? Comment <Mark>SEED</Mark> on any reel and we&apos;ll send you
        the one-pager.
      </p>
    </div>
  );
}
