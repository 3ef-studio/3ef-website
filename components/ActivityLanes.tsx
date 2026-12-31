// components/ActivityLanes.tsx
//
// Commits per project per month, one spark per month. Drawn on the server from data/activity.json.

import { getActivity } from "@/lib/activity";

const COLORS = ["#F1ECE2", "#38B0A8", "#F0702E"];

export default function ActivityLanes() {
  const { months, projects, total } = getActivity();
  const columns = { gridTemplateColumns: `repeat(${months.length}, minmax(0, 1fr))` };
  const middle = Math.floor(months.length / 2);

  return (
    <section aria-labelledby="activity" className="bg-navy-deep text-cream">
      <div className="wrap py-[clamp(36px,5vw,60px)]">
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
          <h2 id="activity" className="font-heading text-[clamp(26px,3vw,34px)] font-semibold leading-[1.1]">
            {total} commits, {projects.length} projects, {months.length} months
          </h2>
          <p className="text-[15px] text-[#B9C6CF]">Bigger spark, busier month. Merges and agent commits count.</p>
        </div>
        <ul className="mt-7 flex flex-col gap-1.5">
          {projects.map((p, row) => {
            const active = p.months.flatMap((n, i) => (n ? [`${months[i]}: ${n}`] : []));
            return (
              <li key={p.id} className="flex flex-wrap items-center gap-x-5 gap-y-0.5 border-t border-[#23435B] pt-1.5">
                <div className="flex flex-[1_0_170px] justify-between gap-3 text-[15px]">
                  <span className="font-semibold">{p.name}</span>
                  <span className="tabular-nums text-[#B9C6CF]">{p.total}</span>
                </div>
                <div
                  role="img"
                  aria-label={`Commits by month. ${active.join(", ")}.`}
                  className="grid h-[38px] min-w-0 flex-[999_1_300px] items-center justify-items-center"
                  style={columns}
                >
                  {p.months.map((n, i) => {
                    const size = `min(${Math.round(6 + Math.sqrt(n) * 3.4)}px, calc(2.2vw + ${Math.round(2 + Math.sqrt(n) * 1.6)}px))`;
                    return (
                      <span
                        key={i}
                        title={`${months[i]}: ${n} commits`}
                        className="block rounded-full"
                        style={n ? { width: size, height: size, background: COLORS[row % 3] } : { width: 3, height: 3, background: "#3D5C73" }}
                      />
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
        <div aria-hidden="true" className="mt-1.5 flex flex-wrap gap-x-5 border-t border-[#23435B] pt-2 text-[13px] text-[#B9C6CF]">
          <div className="flex-[1_0_170px]" />
          <div className="flex min-w-0 flex-[999_1_300px] justify-between">
            <span>{months[0]}</span>
            <span>{months[middle]}</span>
            <span>{months[months.length - 1]}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
