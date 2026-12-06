import { useState, useEffect } from "react";
import "./OrderTracker.css";

const stages = ["Received", "Brewing", "Ready for pickup"];

export default function OrderTracker({ orderId }) {
  const [currentStage, setCurrentStage] = useState(0);

  useEffect(() => {
    if (currentStage === stages.length - 1) {
      return;
    }

    const intervalId = setInterval(() => {
      setCurrentStage((prevStage) => prevStage + 1);
    }, 1500);

    return () => {
      clearInterval(intervalId);
    };
  }, [currentStage]);

  return (
    <div className="order-tracker">
      <p className="tracker-order-id">Tracking order #{orderId}</p>

      <div className="tracker-stages">
        {stages.map((stage, index) => (
          <div
            key={stage}
            className={`tracker-stage ${index <= currentStage ? "active" : ""}`}
          >
            <span className="tracker-dot"></span>
            <span>{stage}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
