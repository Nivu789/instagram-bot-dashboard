"use client";

import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";

interface ChartItem {
  name: string;
  value: number;
  color: string;
}

interface DonutChartProps {
  title: string;
  description: string;
  data: ChartItem[];
  totalLabel: string;
}

export function DonutChart({
  title,
  description,
  data,
  totalLabel,
}: DonutChartProps) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  );

  const chartData =
    total > 0
      ? data.filter((item) => item.value > 0)
      : [
          {
            name: "No data",
            value: 1,
            color: "#e5e7eb",
          },
        ];

  return (
    <Card className="shadow-sm">
      <CardHeader>
        <CardTitle>{title}</CardTitle>

        <CardDescription>
          {description}
        </CardDescription>
      </CardHeader>

      <CardContent>
        <div className="relative h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={75}
                outerRadius={100}
                stroke="none"
                paddingAngle={total > 0 ? 3 : 0}
              >
                {chartData.map((item) => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}
              </Pie>

              {total > 0 && <Tooltip />}
            </PieChart>
          </ResponsiveContainer>

          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold">
              {total}
            </span>

            <span className="text-xs text-muted-foreground">
              {totalLabel}
            </span>
          </div>
        </div>

        <div className="space-y-3">
          {data.map((item) => (
            <div
              key={item.name}
              className="flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <span
                  className="size-2.5 rounded-full"
                  style={{
                    backgroundColor: item.color,
                  }}
                />

                <span className="text-sm text-muted-foreground">
                  {item.name}
                </span>
              </div>

              <span className="text-sm font-semibold">
                {item.value}
              </span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}