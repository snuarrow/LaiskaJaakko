import { useState, useEffect } from 'react';

// Define the prop types
interface ProgressBarProps {
  duration: number; // duration is in seconds
  description: string;
}

function reloadWrapper() {
    window.location.reload()
}

export default function ProgressBar({ duration: duration, description: description }: ProgressBarProps) {
  const [progress, setProgress] = useState<number>(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setProgress((prev) => {
        const next = Math.min(prev + 100 / duration, 100);
        if (next >= 100) window.clearInterval(interval);
        return next;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [duration]);

  useEffect(() => {
    if (progress < 100) return;
    const timeout = window.setTimeout(reloadWrapper, 1000);
    return () => window.clearTimeout(timeout);
  }, [progress]);

  return (
    <div className="progress-bar-container">
      <div>{description}</div>
      <div
        className="progress-bar"
        style={{ width: `${progress}%` }}
      >
        {Math.floor(progress)}%
      </div>
    </div>
  );
};
