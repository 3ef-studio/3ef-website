// components/TellMeterResults.tsx
//
// Results from Tell Meter's docs/EXPERIMENT.md, through December 28, 2026.
// Update them together from that file.

import ZoomImage from "@/components/ZoomImage";

const CALLS = [
  { label: "Down and distance only", value: 64.9, color: "#7F9CB0" },
  { label: "Tell Meter", value: 76.0, color: "#F0702E" },
];

const TELLS = [
  { label: "Season habit", count: 1041, className: "bg-cream text-ink" },
  { label: "New", count: 382, className: "bg-flame text-[#0B2236]" },
  { label: "Could be luck", count: 1325, className: "bg-[#2C5674] text-white" },
];

export default function TellMeterResults() {
  return (
    <>
      <p>Share of calls guessed right in 2026, through December 28, a season the model never trained on.</p>
      {CALLS.map((c) => (
        <div key={c.label} className="mt-4 flex flex-wrap items-center gap-x-[18px] gap-y-1">
          <div className="flex-[1_0_210px]">{c.label}</div>
          <div className="flex min-w-0 flex-[3_1_260px] items-center gap-3">
            <span aria-hidden="true" className="block h-[34px] rounded-[3px]" style={{ width: `${c.value * 0.8}%`, background: c.color }} />
            <strong className="font-heading text-xl">{c.value.toFixed(1)}%</strong>
          </div>
        </div>
      ))}
      <p className="mt-9">It found 2,748 tells. Nearly half could be chance.</p>
      <dl className="mt-3.5 flex">
        {TELLS.map((t) => (
          <div key={t.label} className="flex min-w-0 flex-col-reverse justify-end" style={{ flex: `${t.count} 1 0` }}>
            <dt className="pr-2 pt-2 text-[15px]">{t.label}</dt>
            <dd className={`grid h-[66px] place-items-center font-heading text-[clamp(17px,2vw,23px)] font-bold ${t.className}`}>
              {t.count.toLocaleString("en-US")}
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-9">
        <ZoomImage
          src="/images/projects/tell-meter-calibration.webp"
          alt="Calibration charts for 2025 and 2026: predicted pass chance closely follows the actual pass rate"
          caption="Calibration on two unseen seasons. On the dashed line, a 70% call happens 70% of the time."
          sizes="(min-width: 960px) 760px, 100vw"
        />
      </div>
    </>
  );
}
