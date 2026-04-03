import { useState, useEffect } from "react";
import { getRunStatusStyle } from "../utils/statusStyles";

export default function RunHeader({ run }) {
  const [elapsedTime, setElapsedTime] = useState(0);

  useEffect(() => {
    if (!run || run.status !== "running") return;

    const interval = setInterval(() => {
      setElapsedTime((prev) => prev + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [run?.status]);

  if (!run) return null;

  const statusStyle = getRunStatusStyle(run.status);
  const minutes = Math.floor(elapsedTime / 60);
  const seconds = elapsedTime % 60;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-gray-200 sticky top-0 z-10">
      <div className="flex items-start justify-between gap-6">
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-gray-800 leading-snug">
            {run.query}
          </h1>

          <div className="mt-4 flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Status</span>
              <span
                className={`px-3 py-1 text-xs rounded-full font-semibold flex items-center gap-2 ${statusStyle.className}`}
              >
                {run.status === "running" && (
                  <span className="w-2 h-2 bg-current rounded-full animate-pulse"></span>
                )}
                {statusStyle.icon} {statusStyle.text}
              </span>
            </div>

            {run.status === "running" && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="text-gray-400">⏱</span>
                <span>
                  {minutes}m {seconds}s
                </span>
              </div>
            )}

            {run.status === "complete" && run.duration_ms && (
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span className="text-gray-400">⏱</span>
                <span>{(run.duration_ms / 1000).toFixed(1)}s</span>
              </div>
            )}
          </div>
        </div>

        {run.status === "complete" && (
          <div className="text-right">
            <p className="text-2xl">✓</p>
            <p className="text-xs text-gray-500 mt-1">Complete</p>
          </div>
        )}

        {run.status === "failed" && (
          <div className="text-right">
            <p className="text-2xl">✕</p>
            <p className="text-xs text-gray-500 mt-1">Failed</p>
          </div>
        )}
      </div>
    </div>
  );
}