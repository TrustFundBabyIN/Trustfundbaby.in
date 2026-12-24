"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { formatCompactINR, formatINR, sipFutureValue } from "@/lib/format";
import { Section, SectionHeader } from "@/components/landing/section";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";

const PPF_RATE = 7.1;

function Control({
  label,
  value,
  min,
  max,
  step,
  minLabel,
  maxLabel,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  minLabel: string;
  maxLabel: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <label className="text-sm text-muted-foreground">{label}</label>
        <span className="font-heading text-lg font-medium tracking-tight tabular-nums">
          {value}
        </span>
      </div>
      <Slider
        value={[value]}
        min={min}
        max={max}
        step={step}
        aria-label={label}
        onValueChange={([next]) => onChange(next)}
      />
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{minLabel}</span>
        <span>{maxLabel}</span>
      </div>
    </div>
  );
}

export function Calculator() {
  const [monthly, setMonthly] = useState(3000);
  const [years, setYears] = useState(21);
  const [rate, setRate] = useState(12);

  const result = useMemo(() => {
    const corpus = sipFutureValue(monthly, years, rate);
    const invested = monthly * years * 12;
    const ppf = sipFutureValue(monthly, years, PPF_RATE);

    return {
      corpus,
      invested,
      returns: corpus - invested,
      ppf,
      extra: corpus - ppf,
    };
  }, [monthly, years, rate]);

  return (
    <Section id="calculator">
      <SectionHeader
        eyebrow="Interactive calculator"
        title="See what you put in, and an illustration of what it could become"
        description="Drag the sliders. What you put in is exact; the value at the end is only an illustration."
      />

      <div className="mt-12 grid gap-10 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-8">
          <Control
            label="Monthly SIP"
            value={monthly}
            min={100}
            max={50000}
            step={100}
            minLabel="₹100"
            maxLabel="₹50,000"
            onChange={setMonthly}
          />
          <Control
            label="Duration (years)"
            value={years}
            min={5}
            max={90}
            step={1}
            minLabel="5 years"
            maxLabel="90 years"
            onChange={setYears}
          />
          <Control
            label="Expected returns (%)"
            value={rate}
            min={7}
            max={13}
            step={0.5}
            minLabel="7%"
            maxLabel="13%"
            onChange={setRate}
          />
          <p className="text-sm text-muted-foreground">
            That&apos;s just {formatINR(monthly / 30)} per day.
          </p>
        </div>

        <Card>
          <CardContent className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <p className="text-xs text-muted-foreground">
                You put in over {years} years
              </p>
              <p className="text-lg font-medium tabular-nums">
                {formatINR(result.invested)}{" "}
                <span className="text-sm font-normal text-muted-foreground">
                  ({formatINR(monthly)} × {years * 12} months)
                </span>
              </p>
              <p className="mt-3 text-xs text-muted-foreground">
                Illustrative value after {years} years
              </p>
              <p className="font-heading text-4xl font-medium tracking-tight tabular-nums transition-all duration-300 sm:text-5xl">
                {formatCompactINR(result.corpus)}
              </p>
              <p className="text-xs leading-snug text-muted-foreground">
                Illustrative only, assuming {rate}% a year. Not a promise;
                mutual fund returns can be lower or negative.
              </p>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                <div
                  className="bg-primary-gradient h-full rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${Math.min(100, (result.invested / result.corpus) * 100)}%`,
                  }}
                />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>You put in {formatCompactINR(result.invested)}</span>
                <span>Illustrative gain {formatCompactINR(result.returns)}</span>
              </div>
            </div>

            <Separator />

            <div className="flex flex-col gap-3">
              <p className="text-xs text-muted-foreground">
                vs PPF ({PPF_RATE}% fixed)
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-0.5">
                  <p className="text-xs text-muted-foreground">
                    PPF would give
                  </p>
                  <p className="text-sm font-medium tabular-nums">
                    {formatCompactINR(result.ppf)}
                  </p>
                </div>
                <div className="flex flex-col gap-0.5">
                  <p className="text-xs text-muted-foreground">
                    Difference at {rate}%
                  </p>
                  <p className="text-sm font-medium tabular-nums">
                    {result.extra >= 0 ? "+" : "−"}
                    {formatCompactINR(Math.abs(result.extra))}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 max-w-3xl border-t pt-6">
        <p className="text-xs font-medium text-foreground">
          Disclaimer
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          This calculator is for illustration only. The figures shown are not a
          projection, forecast, or promise of returns. They are calculated using
          the rate <em>you</em> choose, and actual returns from any mutual fund
          scheme will differ — they may be lower, and you may get back less than
          you invested.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          AMFI permits a calculator like this one to let you choose the rate across
          a range of 2% to 13% a year, and no higher (Best Practices Guidelines
          Circular No. 109 / 2023-24, clause 9). The upper end of that range is the
          mean of ten-year rolling returns between 1 June 2013 and 30 May 2023
          (Nifty 50 12.93%, Sensex 12.64%, 10-year G-Sec 7.20%). The rate you pick
          is your own assumption, not our forecast, and it is not tied to any
          scheme.
        </p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
          <strong className="font-medium text-foreground">
            Mutual Fund investments are subject to market risks, read all scheme
            related documents carefully.
          </strong>{" "}
          Past performance does not indicate future results. Comparisons with
          fixed-rate instruments such as PPF use published rates for illustration
          and are not a recommendation. TFB EduVest LLP is an AMFI-registered
          distributor (ARN-368678) and does not provide investment advice. Tax
          treatment depends on your circumstances — consult a chartered
          accountant.{" "}
          <Link href="/disclaimer" className="underline underline-offset-4">
            Full disclaimer
          </Link>
        </p>
      </div>
    </Section>
  );
}
