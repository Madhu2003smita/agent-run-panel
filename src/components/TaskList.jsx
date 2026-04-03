import TaskItem from "./TaskItem";

export default function TaskList({ tasks }) {
  if (!tasks || Object.keys(tasks).length === 0) return null;

  // Group tasks by parallel_group
  const groups = {};
  const ungroupedTasks = [];

  Object.values(tasks).forEach((task) => {
    if (task.parallel_group) {
      if (!groups[task.parallel_group]) {
        groups[task.parallel_group] = [];
      }
      groups[task.parallel_group].push(task);
    } else {
      ungroupedTasks.push(task);
    }
  });

  // Sort ungrouped tasks by spawn time
  ungroupedTasks.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));

  return (
    <div className="space-y-6">
      {/* Render ungrouped sequential tasks */}
      {ungroupedTasks.map((task) => (
        <div key={task.task_id}>
          <TaskItem task={task} />
        </div>
      ))}

      {/* Render grouped parallel tasks */}
      {Object.entries(groups).map(([groupId, groupTasks]) => (
        <div key={groupId}>
          <div className="mb-2 flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500 uppercase">
              📦 Parallel Group: {groupId}
            </span>
            <div className="flex-1 h-px bg-gray-200"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {groupTasks
              .sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0))
              .map((task) => (
                <TaskItem key={task.task_id} task={task} />
              ))}
          </div>
        </div>
      ))}
    </div>
  );
}