export default function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="text-center space-y-6">
        <div className="text-6xl">📊</div>
        <h1 className="text-3xl font-bold text-gray-800">
          Waiting for Agent Run
        </h1>
        <p className="text-gray-600 text-lg max-w-md">
          Submit a research query to begin. The run will unfold in real time
          below.
        </p>
        <div className="mt-8 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <p className="text-sm text-blue-700">
            💡 <strong>Tip:</strong> You'll see tasks spawn, tools execute,
            intermediate results appear, and the final analysis emerge as it
            happens.
          </p>
        </div>
      </div>
    </div>
  );
}