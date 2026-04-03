import { useState } from "react";
import { getStatusStyle } from "../utils/statusStyles";

export default function TaskItem({ task }) {
  const [showDetails, setShowDetails] = useState(false);

  if (!task) return null;

  const status = getStatusStyle(task.status, task.reason);
  const hasToolCalls = task.tool_calls && task.tool_calls.length > 0;
  const hasFailed = task.previous_statuses?.includes("failed");
  const isRetry = task.status === "running" && hasFailed;

  return (
    <div
      className={`bg-white rounded-xl shadow border transition-all duration-200 hover:shadow-lg ${
        task.status === "cancelled" && task.reason === "sufficient_data"
          ? "border-blue-200 bg-blue-50"
          : task.status === "failed"
          ? "border-red-200 bg-red-50"
          : task.status === "complete"
          ? "border-green-200 bg-green-50"
          : task.status === "running"
          ? "border-yellow-200"
          : "border-gray-200"
      }`}
    >
      <div className="p-5">
        <div className="flex justify-between items-start gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-3">
              <div className="relative flex-1">
                <h3 className="font-semibold text-gray-800 text-base break-words">
                  {task.label}
                </h3>

                {isRetry && (
                  <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-orange-100 text-orange-700 rounded font-semibold">
                    Retrying...
                  </span>
                )}

                {task.status === "cancelled" && task.reason === "sufficient_data" && (
                  <span className="inline-block mt-1 px-2 py-0.5 text-xs bg-blue-100 text-blue-700 rounded font-semibold">
                    Adequate (Stopped Early)
                  </span>
                )}
              </div>
            </div>

            <p className="text-xs text-gray-500 mt-2">
              Agent: <span className="font-mono text-gray-700">{task.agent}</span>
            </p>

            {task.depends_on && task.depends_on.length > 0 && (
              <p className="text-xs text-gray-500 mt-1">
                Depends on: {task.depends_on.join(", ")}
              </p>
            )}

            {task.parallel_group && (
              <p className="text-xs text-gray-500 mt-1">
                📦 Parallel group: <span className="font-mono">{task.parallel_group}</span>
              </p>
            )}

            {task.error && (
              <div className="mt-3 p-3 bg-red-100 rounded-lg border border-red-200">
                <p className="text-xs font-semibold text-red-700">Error:</p>
                <p className="text-xs text-red-800 mt-1">{task.error}</p>
                {task.message && (
                  <p className="text-xs text-red-800 mt-1">{task.message}</p>
                )}
              </div>
            )}

            {task.status === "cancelled" && task.message && (
              <div className="mt-3 p-3 bg-blue-100 rounded-lg border border-blue-200">
                <p className="text-xs text-blue-800">{task.message}</p>
              </div>
            )}
          </div>

          <span
            className={`px-3 py-1 text-xs rounded-full font-semibold flex items-center gap-1 shrink-0 ${status.className}`}
          >
            {status.icon} {status.text}
          </span>
        </div>

        {/* Agent Thoughts */}
        {task.agent_thought && (
          <div className="mt-4 p-3 bg-purple-50 rounded-lg border border-purple-200">
            <p className="text-xs font-semibold text-purple-700 mb-2">💭 Agent Thought:</p>
            <p className="text-sm text-purple-800 italic">{task.agent_thought}</p>
          </div>
        )}

        {/* Tool Calls */}
        {hasToolCalls && (
          <div className="mt-4 space-y-2">
            {task.tool_calls.map((call, i) => (
              <div
                key={i}
                className="p-3 bg-gray-50 rounded-lg border border-gray-200"
              >
                <div
                  className="flex items-center justify-between cursor-pointer"
                  onClick={() => setShowDetails(!showDetails)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-gray-700">
                      🔧 {call.tool}
                    </span>
                    {call.result && (
                      <span className="text-xs text-gray-500">✓</span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500">
                    {showDetails ? "▼" : "▶"}
                  </span>
                </div>

                {showDetails && (
                  <div className="mt-2 space-y-2 text-xs text-gray-600">
                    {call.input_summary && (
                      <p>
                        <strong>Input:</strong> {call.input_summary}
                      </p>
                    )}
                    {call.result?.output_summary && (
                      <p>
                        <strong>Result:</strong> {call.result.output_summary}
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Partial Outputs */}
        {task.outputs && task.outputs.length > 0 && (
          <div className="mt-4 space-y-2">
            {task.outputs.map((output, i) => (
              <div
                key={i}
                className={`p-3 rounded-lg border ${
                  output.is_final
                    ? "bg-green-50 border-green-200"
                    : "bg-yellow-50 border-yellow-200"
                }`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-sm shrink-0 mt-0.5">
                    {output.is_final ? "✓" : "⏳"}
                  </span>
                  <div className="flex-1">
                    <p className="text-sm text-gray-800">{output.content}</p>
                    {output.is_final && output.quality_score !== null && (
                      <p className="text-xs text-gray-600 mt-1">
                        Quality: {(output.quality_score * 100).toFixed(0)}%
                      </p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}