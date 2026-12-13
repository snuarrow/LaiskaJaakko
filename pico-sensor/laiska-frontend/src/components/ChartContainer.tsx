import { useState, useEffect } from "react";
import RealTimeChart from "./RealTimeChart";
import { API_URL } from "../config";
import axios from "axios";

type SensorData = {
  name: string;
  index: number;
  type: string;
  min: number;
  max: number;
  times: number[];
  values: number[];
};

export default function ChartContainer() {
  const [data, setData] = useState<SensorData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let disposed = false;
    let intervalId: number | undefined;
    let inFlight: AbortController | null = null;

    const clearPolling = () => {
      if (intervalId !== undefined) {
        window.clearInterval(intervalId);
        intervalId = undefined;
      }
    };

    const fetchSensorData = async () => {
      if (disposed || inFlight) return;

      const controller = new AbortController();
      inFlight = controller;
      try {
        const response = await axios.get<SensorData[]>(
          API_URL + "/api/v1/sensor_data",
          { signal: controller.signal },
        );
        if (!disposed) setData(response.data);
      } catch (error) {
        if (!disposed && !axios.isCancel(error)) {
          console.error("Error fetching sensor data:", error);
        }
      } finally {
        if (inFlight === controller) inFlight = null;
        if (!disposed) setLoading(false);
      }
    };

    const startPolling = () => {
      clearPolling();
      if (document.hidden) return;
      intervalId = window.setInterval(() => {
        void fetchSensorData();
      }, 60000);
    };

    const stopPolling = () => {
      clearPolling();
      if (inFlight) {
        inFlight.abort();
        inFlight = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopPolling();
      } else {
        void fetchSensorData();
        startPolling();
      }
    };

    void fetchSensorData();
    if (!document.hidden) startPolling();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      disposed = true;
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);
  if (loading) return <div>Loading...</div>;

  return (
    <div>
      {data.map((item) => (
        <div className="chart" key={item.index}>
          <RealTimeChart
            sensorIndex={item.index}
            min={item.min}
            max={item.max}
            name={item.name}
            type={item.type}
            times={item.times}
            values={item.values}
          />
        </div>
      ))}
    </div>
  );
}
