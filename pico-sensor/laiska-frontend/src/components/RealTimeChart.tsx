import { memo, useMemo } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  Filler,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  TimeScale,
  Tooltip,
} from "chart.js";
import type { ChartData, ChartOptions, Point, TimeScaleOptions } from "chart.js";
import "chartjs-adapter-date-fns";

ChartJS.register(
  Filler,
  LineController,
  LineElement,
  LinearScale,
  PointElement,
  TimeScale,
  Tooltip,
);

type RealTimeChartProps = {
  sensorIndex: number;
  min: number;
  max: number;
  name: string;
  type: string;
  times: number[];
  values: number[];
};

const xAxisOptions: Partial<TimeScaleOptions> = {
  type: "time",
  // @ts-expect-error Chart.js adapter time options require fields omitted by these definitions
  time: {
    unit: "hour",
    displayFormats: {
      hour: "HH",
    },
  },
  // @ts-expect-error Chart.js tick types do not preserve this Partial wrapper
  ticks: {
    maxTicksLimit: 7,
  },
  grid: {
    color: "rgba(255, 255, 255, 0.1)",
  },
};

function RealTimeChart({
  sensorIndex,
  min,
  max,
  name,
  type,
  times,
  values,
}: RealTimeChartProps) {
  const chartData = useMemo<ChartData<"line", Point[]>>(() => {
    const label =
      type === "MH-Moisture"
        ? "Soil Moisture " + sensorIndex + ": " + name
        : name;
    return {
      datasets: [
        {
          fill: true,
          label,
          data: times.map((timestamp, index) => ({
            x: timestamp * 1000,
            y: values[index],
          })),
          borderWidth: 1.5,
          pointRadius: 0,
          pointHoverRadius: 2,
          tension: 0.1,
          parsing: false,
          normalized: true,
          decimation: {
            enabled: true,
            algorithm: "lttb",
            samples: 120,
          },
        },
      ],
    };
  }, [name, sensorIndex, times, type, values]);

  const chartOptions = useMemo<ChartOptions<"line">>(() => ({
    animation: false,
    responsive: true,
    resizeDelay: 100,
    normalized: true,
    parsing: false,
    events: [],
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        enabled: false,
      },
    },
    scales: {
      y: {
        type: "linear",
        min,
        max,
        grid: {
          color: "rgba(255, 255, 255, 0.1)",
        },
        ticks: {
          maxTicksLimit: 5,
        },
      },
      x: xAxisOptions,
    },
  }), [max, min]);

  return <Line data={chartData} options={chartOptions} />;
}

export default memo(RealTimeChart);
