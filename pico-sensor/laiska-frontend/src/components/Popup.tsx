import React, { useState, useEffect } from "react";
import axios from "axios";
import PlantNameEdit from "./PlantNameEdit";
import UpdateComponent from "./UpdateComponent";
import { API_URL } from "../config";

interface PopupProps {
  isOpen: boolean;
  onClose: () => void;
}

type SensorMeta = {
  name: string;
  index: number;
  type: string;
};

export default function Popup({ isOpen: isOpen, onClose: onClose }: PopupProps) {
  const handleReload = () => {
    onClose();
  };
  const [data, setData] = useState<SensorMeta[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (!isOpen) return;

    const controller = new AbortController();
    let disposed = false;

    const fetchSensorMeta = async () => {
      try {
        const response = await axios.get(API_URL + "/api/v1/sensor_meta", {
          signal: controller.signal,
        });
        if (!disposed) setData(response.data);
      } catch (error) {
        if (!disposed && !axios.isCancel(error)) {
          console.error("Error fetching sensor meta:", error);
        }
      } finally {
        if (!disposed) setLoading(false);
      }
    };
    void fetchSensorMeta();

    return () => {
      disposed = true;
      controller.abort();
    };
  }, [isOpen]);
  if (!isOpen) return null;
  if (loading) return (
    <div className="popup-overlay">
      <div className="popup-content">
        <div>Loading...</div>
      </div>
    </div>
  );
  return (
    <div className="popup-overlay">
      <div className="popup-content">
        <button className="popup-close" onClick={handleReload}>
          ×
        </button>
        <h2>Edit plant names:</h2>
        {(() => {
          const elements: React.ReactNode[] = [];
          data.forEach((item, index) => {
            if (item.type === "MH-Moisture") {
              elements.push(
                <PlantNameEdit
                  key={index}
                  sensorName={item.name}
                  sensorIndex={item.index}
                />,
              );
            }
          });
          return elements;
        })()}
        <UpdateComponent></UpdateComponent>
      </div>
    </div>
  );
}
