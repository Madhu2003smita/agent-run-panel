import { useEffect, useState } from "react";
import RunHeader from "./components/RunHeader";
import TaskList from "./components/TaskList";
import FinalOutput from "./components/FinalOutput";
import EmptyState from "./components/EmptyState";
import { startMockRun } from "./mock/eventEmitter";

function App() {
  const [run, setRun] = useState(null);
  const [tasks, setTasks] = useState({});
  const [finalOutput, setFinalOutput] = useState(null);
  const [runStartTime, setRunStartTime] = useState(null);
  const [fixture, setFixture] = useState("success");

  useEffect(() => {
    // Start the mock run
    startMockRun(handleEvent, fixture);
  }, [fixture]);

  const handleEvent = (event) => {
    console.log("Event:", event.type, event);

    switch (event.type) {
      case "run_started":
        setRunStartTime(Date.now());
        setRun({
          run_id: event.run_id,
          query: event.query,
          status: "running",
          duration_ms: 0,
        });
        setTasks({});
        setFinalOutput(null);
        break;

      case "agent_thought":
        if (event.task_id && event.task_id !== "coordinator") {
          setTasks((prev) => ({
            ...prev,
            [event.task_id]: {
              ...prev[event.task_id],
              agent_thought: event.thought,
            },
          }));
        }
        break;

      case "task_spawned":
        setTasks((prev) => ({
          ...prev,
          [event.task_id]: {
            task_id: event.task_id,
            label: event.label,
            agent: event.agent,
            spawned_by: event.spawned_by,
            parallel_group: event.parallel_group,
            depends_on: event.depends_on || [],
            status: "running",
            timestamp: event.timestamp,
            outputs: [],
            tool_calls: [],
            previous_statuses: [],
            error: null,
            reason: null,
            message: null,
            agent_thought: null,
          },
        }));
        break;

      case "tool_call":
        setTasks((prev) => ({
          ...prev,
          [event.task_id]: {
            ...prev[event.task_id],
            tool_calls: [
              ...(prev[event.task_id]?.tool_calls || []),
              {
                tool: event.tool,
                input_summary: event.input_summary,
                timestamp: event.timestamp,
                result: null,
              },
            ],
          },
        }));
        break;

      case "tool_result":
        setTasks((prev) => {
          const task = prev[event.task_id];
          const toolCalls = [...(task?.tool_calls || [])];
          const lastCall = toolCalls[toolCalls.length - 1];
          if (lastCall && lastCall.tool === event.tool) {
            lastCall.result = {
              output_summary: event.output_summary,
              timestamp: event.timestamp,
            };
          }
          return {
            ...prev,
            [event.task_id]: {
              ...task,
              tool_calls: toolCalls,
            },
          };
        });
        break;

      case "partial_output":
        setTasks((prev) => ({
          ...prev,
          [event.task_id]: {
            ...prev[event.task_id],
            outputs: [
              ...(prev[event.task_id]?.outputs || []),
              {
                content: event.content,
                is_final: event.is_final,
                quality_score: event.quality_score,
                timestamp: event.timestamp,
              },
            ],
          },
        }));
        break;

      case "task_update":
        setTasks((prev) => {
          const oldTask = prev[event.task_id];
          const oldStatus = oldTask?.status;
          const previousStatuses = oldTask?.previous_statuses || [];

          if (oldStatus && oldStatus !== event.status) {
            previousStatuses.push(oldStatus);
          }

          return {
            ...prev,
            [event.task_id]: {
              ...oldTask,
              status: event.status,
              error: event.error,
              reason: event.reason,
              message: event.message,
              previous_statuses: previousStatuses,
            },
          };
        });
        break;

      case "run_complete":
        setRun((prev) => ({
          ...prev,
          status: "complete",
          duration_ms: event.duration_ms,
          task_count: event.task_count,
        }));
        setFinalOutput(event.output);
        break;

      case "run_error":
        setRun((prev) => ({
          ...prev,
          status: "failed",
          error: event.message,
        }));
        break;

      default:
        break;
    }
  };

  const resetRun = () => {
    setRun(null);
    setTasks({});
    setFinalOutput(null);
    setRunStartTime(null);
  };

  const handleFixtureSwitch = (newFixture) => {
    resetRun();
    setFixture(newFixture);
  };

  if (!run) {
    return (
      <>
        <EmptyState />
        <div className="fixed bottom-6 right-6 space-y-2">
          <button
            onClick={() => handleFixtureSwitch("success")}
            className="block w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition"
          >
            ▶ Run Success
          </button>
          <button
            onClick={() => handleFixtureSwitch("error")}
            className="block w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition"
          >
            ▶ Run Error
          </button>
        </div>
      </>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-100 to-gray-200 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <RunHeader run={run} />

        <TaskList tasks={tasks} />

        {finalOutput && <FinalOutput output={finalOutput} />}

        {run.status !== "running" && (
          <div className="flex gap-3 justify-center mt-8">
            <button
              onClick={() => handleFixtureSwitch("success")}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition"
            >
              ▶ Run Again (Success)
            </button>
            <button
              onClick={() => handleFixtureSwitch("error")}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition"
            >
              ▶ Run Again (Error)
            </button>
            <button
              onClick={resetRun}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-semibold transition"
            >
              Reset
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;