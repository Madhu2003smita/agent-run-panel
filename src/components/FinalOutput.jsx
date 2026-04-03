export default function FinalOutput({ output }) {
  if (!output) return null;

  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-8 rounded-2xl shadow-xl border-2 border-green-300 mt-8">
      <div className="flex items-center gap-3 mb-6">
        <span className="text-3xl">✓</span>
        <h2 className="text-2xl font-bold text-green-800">Final Output</h2>
      </div>

      <div className="space-y-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100">
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Summary
          </h3>
          <p className="text-gray-800 leading-relaxed text-base">
            {output.summary}
          </p>
        </div>

        {output.citations && output.citations.length > 0 && (
          <div className="bg-white p-6 rounded-xl shadow-sm border border-green-100">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-4">
              Citations
            </h3>
            <div className="space-y-3">
              {output.citations.map((citation, i) => (
                <div key={i} className="flex gap-3 text-sm">
                  <span className="font-semibold text-green-700 inline-block min-w-12">
                    [{citation.ref_id}]
                  </span>
                  <div>
                    <p className="font-medium text-gray-800">
                      {citation.title}
                    </p>
                    <p className="text-gray-600 text-xs">
                      {citation.source}
                      {citation.page && ` • p. ${citation.page}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}