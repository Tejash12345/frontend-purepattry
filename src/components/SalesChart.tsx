import { formatPrice, plural } from "@/lib/utils";
import { SalesDay } from "@/types";
import { KeyboardEvent, useState } from "react";

type Props = {
  daily: SalesDay[];
};

// "2026-12-26" is a calendar day, so it is read and shown in the same zone.
const formatDay = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });

// The next round number: 27,700 becomes 30,000.
const roundUp = (value: number) => {
  const step = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 3, 4, 6, 8, 10].map((n) => n * step).find((n) => n >= value)!;
};

const SalesChart = ({ daily }: Props) => {
  const [selected, setSelected] = useState<number>();

  const max = Math.max(...daily.map(({ revenue }) => revenue));
  const top = max > 0 ? roundUp(max) : 0;
  // A chart that changes its range starts without a selection.
  const day = selected === undefined ? undefined : daily[selected];

  const handleKeyDown = (event: KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (step) {
      event.preventDefault();
      setSelected((index = daily.length - (step > 0 ? 1 : 0)) =>
        Math.min(daily.length - 1, Math.max(0, index + step))
      );
    }
  };

  return (
    <div className="space-y-3">
      <p className="min-h-6 text-sm" aria-live="polite">
        {day ? (
          <>
            <span className="font-semibold">{formatDay(day.date)}:</span>{" "}
            {formatPrice(day.revenue)} from {plural(day.orders, "order")}
          </>
        ) : (
          <span className="text-muted-foreground">
            Point at or tap a bar to see the day.
          </span>
        )}
      </p>
      <div
        role="group"
        aria-label="Sales per day. Use the left and right arrow keys to go through the days."
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerLeave={() => setSelected(undefined)}
        className="relative h-44 rounded-md pt-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
      >
        <span className="absolute left-0 top-0 text-xs text-muted-foreground">
          {formatPrice(top)}
        </span>
        <div className="relative h-full border-b border-t border-b-input">
          <div className="absolute inset-x-0 top-1/2 border-t" />
          <div
            className="absolute inset-0 flex items-stretch"
            style={{ gap: daily.length > 30 ? 1 : 2 }}
          >
            {daily.map(({ date, revenue }, index) => (
              <div
                key={date}
                onPointerEnter={() => setSelected(index)}
                onPointerDown={() => setSelected(index)}
                className="flex min-w-0 flex-1 items-end justify-center"
              >
                <div
                  className={`w-full max-w-10 rounded-t ${
                    selected === undefined || selected === index
                      ? "bg-primary"
                      : "bg-orange-300"
                  }`}
                  style={{ height: top ? `${(revenue / top) * 100}%` : 0 }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex justify-between text-xs text-muted-foreground">
        <span>{formatDay(daily[0].date)}</span>
        <span>{formatDay(daily[daily.length - 1].date)}</span>
      </div>
      <details>
        <summary className="flex h-11 w-fit cursor-pointer items-center rounded-lg text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          Show as a table
        </summary>
        <div className="max-h-80 overflow-y-auto">
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="border-b text-left">
                <th className="py-2 font-semibold">Day</th>
                <th className="py-2 text-right font-semibold">Orders</th>
                <th className="py-2 text-right font-semibold">Sales</th>
              </tr>
            </thead>
            <tbody>
              {[...daily].reverse().map(({ date, orders, revenue }) => (
                <tr key={date} className="border-b last:border-0">
                  <td className="py-2">{formatDay(date)}</td>
                  <td className="py-2 text-right">{orders}</td>
                  <td className="py-2 text-right">{formatPrice(revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
};

export default SalesChart;
