"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";

import type {
  DailyDeliveryStats,
} from "@/types/analytics.types";

function formatChartDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(value));
}

export function PerformanceChart({
  data,
}: {
  data: DailyDeliveryStats[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Message performance</CardTitle>

        <CardDescription>
          Daily automation activity (UTC)
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="h-[350px] w-full min-w-0">
          <ResponsiveContainer
            width="100%"
            height="100%"
          >
            <LineChart
              data={data}
              margin={{
                top: 10,
                right: 15,
                left: -20,
                bottom: 0,
              }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="var(--border)"
              />

              <XAxis
                dataKey="date"
                tickFormatter={formatChartDate}
                tickLine={false}
                axisLine={false}
                minTickGap={25}
                tick={{ fontSize: 12 }}
              />

              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 12 }}
              />

              <Tooltip
                labelFormatter={(value) =>
                  formatChartDate(String(value))
                }
              />

              <Legend />

              <Line
                type="linear"
                dataKey="sent"
                name="DMs sent"
                stroke="#8b5cf6"
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 5 }}
              />

              <Line
                type="linear"
                dataKey="publicRepliesSent"
                name="Public replies"
                stroke="#16a34a"
                strokeWidth={2}
                dot={false}
              />

              <Line
                type="linear"
                dataKey="failed"
                name="Failed DMs"
                stroke="#ef4444"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}