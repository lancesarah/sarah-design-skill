import { ChartTooltip as SharedChartTooltip } from "@lance-live/sds";

export function ChartTooltip({ label, value }: { label: string; value: string }) {
  return <SharedChartTooltip label={label} value={value} popover="manual" />;
}
