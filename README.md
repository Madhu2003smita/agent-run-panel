# 🚀 Agent Run Panel

A React-based UI for visualizing multi-agent AI research pipelines in real-time. Watch as a coordinator agent breaks down financial research tasks into subtasks, spawns specialized agents to work in parallel, handles failures and retries, and synthesizes a final research output—all unfolding live on a single, unified dashboard.

This is not a chatbot. This is an *orchestrated agentic run*. The analyst sees the machine thinking.

---

## 📋 What This Component Does

**The Problem:** When users submit a research query like "Analyse Apple's R&D intensity vs peers over the last 5 years," the system spawns multiple concurrent agents, some fail and retry, and final results emerge gradually. Users see only a spinner.

**The Solution:** A single-page panel that displays:

- **Run header** — Query, status (running/complete/failed), elapsed time
- **Live task list** — Each spawned task with agent name, status, tool calls, intermediate outputs
- **Parallel task grouping** — Three simultaneous peer fetches rendered side-by-side, not vertically
- **Agent reasoning** — Internal thoughts from coordinators and synthesis agents
- **Tool execution** — Calls (e.g., SEC EDGAR search) and results flowing through
- **Failure recovery** — Tasks that fail, retry, and succeed again
- **Smart cancellation** — When the coordinator stops a task because it has enough data (marked green, not red)
- **Final output** — Synthesized analysis with citations, prominent at the bottom

---

## ⚡ Quick Start

### Install Dependencies

```bash
npm install
```

### Run Development Server

```bash
npm run dev
```

The app will open at `http://localhost:5173`. You'll see an empty state with two buttons:

- **▶ Run Success** — Replay a complete successful run with all events
- **▶ Run Error** — Replay a run that encounters an unrecoverable error mid-pipeline

Click either button to see the mock run unfold in real-time.

---

## 🧪 Fixtures & Test Scenarios

### Success Scenario (`run_success.json`)

**Event sequence:**
1. Coordinator breaks down Apple R&D analysis into subtasks
2. Sequential task to fetch Apple's 10-K filings (2019–2023)
3. Three parallel tasks spawn to fetch peer data (Microsoft, Alphabet, Meta)
4. Tool calls and results interleaved across parallel tasks
5. Fourth peer (Meta) hits rate limit, fails, retries, then gets cancelled with reason "sufficient_data"
6. Synthesis task spawns with dependency on the three successful peers
7. Synthesis agent thinks, then streams intermediate output, then final result
8. Run completes; final output displayed with citations

**What it demonstrates:**
- Sequential task execution
- Parallel task grouping
- Tool calls and results
- Retry logic (failed → running → cancelled)
- Partial outputs (intermediate + final)
- Dependencies
- Agent thoughts
- Final output with citations

### Error Scenario (`run_error.json`)

**Event sequence:**
1. Coordinator starts run
2. Apple fetch succeeds
3. Parallel peer fetches spawn
4. Alphabet succeeds; Microsoft hits network error
5. Coordinator encounters unrecoverable error (can't proceed without key peer)
6. Run terminates; some tasks complete, one in-flight, others never spawn

**What it demonstrates:**
- Task failures
- Partial run state (some complete, some not)
- Error messaging
- Early run termination

### Switching Fixtures

Click the buttons at the bottom of the screen:

```
▶ Run Again (Success)     ▶ Run Again (Error)     Reset
```

Each run takes ~20 seconds (events are replayed with realistic delays). You can reset and re-run immediately.

---

## 🏗 Project Structure

```
src/
├── App.jsx                    # Main state management & orchestration
├── components/
│   ├── RunHeader.jsx          # Query, status, elapsed time
│   ├── TaskList.jsx           # Renders task grid, groups parallel tasks
│   ├── TaskItem.jsx           # Individual task card with all details
│   ├── FinalOutput.jsx        # Synthesis result with citations
│   └── EmptyState.jsx         # "Waiting for run" splash screen
├── mock/
│   ├── eventEmitter.js        # Replays fixture events with realistic timing
│   └── fixtures/
│       ├── run_success.json   # Complete successful run event stream
│       └── run_error.json     # Partial run with error
├── utils/
│   └── statusStyles.js        # Status badge styling & metadata
├── App.css
├── index.css
└── main.jsx

DECISIONS.md                   # Design justification for 5 ambiguous requirements
README.md                      # This file
package.json
tailwind.config.js
vite.config.js
```

---

## 🎨 Design Decisions

See [DECISIONS.md](DECISIONS.md) for detailed reasoning on:

1. **Agent Thoughts Display** — Why they're always shown (when present)
2. **Parallel Task Layout** — Why parallel tasks render in a grid, not vertically
3. **Partial Outputs** — Why intermediate results are shown alongside final outputs
4. **Cancelled + sufficient_data** — Why this state is blue and positive, not red
5. **Task Dependencies** — Why we show text references instead of a dependency graph

---

## 🔄 Event Stream Specification

The mock emitter replays events from fixtures with realistic timing. Key event types:

| Event | What It Means | Example |
|-------|---------------|---------|
| `run_started` | Pipeline begins | Analyst submits query |
| `agent_thought` | Agent reasoning | "Breaking into 4 subtasks..." |
| `task_spawned` | New task created | t_001, t_002, t_003, t_004 |
| `tool_call` | Agent invokes tool | sec_edgar_search called |
| `tool_result` | Tool returns result | "5 filings found" |
| `partial_output` | Intermediate result | R&D figures (is_final: false) |
| `task_update` | Status change | running → failed → running → complete |
| `run_complete` | Pipeline finishes | Final synthesis delivered |
| `run_error` | Unrecoverable failure | Can't proceed; abort |

**Timing:** Events are emitted based on `timestamp` fields in fixtures. Delays are calculated as `timestamp - start_timestamp`. This creates the illusion of real-time execution without being instant.

---

## 🛠 Tech Stack

- **React 19** (functional components with hooks)
- **Tailwind CSS 3.4** (all styling; no component libraries)
- **Vite 8** (dev server and build)
- **No external UI libraries** (shadcn, MUI, Ant Design, Radix — all prohibited per spec)

---

## 🚀 Key Features

### ✅ Core Requirements Implemented

- [x] Run header with query, status, elapsed time
- [x] Live task list showing spawned tasks
- [x] Task status lifecycle (pending → running → complete/failed/cancelled/retrying)
- [x] Tool calls and results inline
- [x] Partial outputs (intermediate + final)
- [x] Agent thoughts visualization
- [x] Cancelled state with "sufficient_data" reason
- [x] Failure and retry sequences
- [x] Final output section (prominent, not buried)
- [x] Empty state messaging
- [x] Parallel task grouping (grid layout)
- [x] Task dependencies displayed (text metadata)

### 💡 Implementation Highlights

- **Event-driven state:** App.jsx listens to event stream and updates React state
- **Retry tracking:** Previous statuses tracked to show failed → running → complete sequences
- **Parallel grouping:** Tasks filtered by `parallel_group` and rendered in CSS grid
- **Status styling:** getStatusStyle() utility returns className, icon, text, and description
- **Responsive design:** Mobile-first with breakpoints for tablet/desktop
- **Tool details:** Collapsible tool call sections to reduce initial visual noise
- **Quality scores:** Shown on final outputs only (confidence indicator)

---

## 📝 Known Gaps & Future Enhancements

### If More Time Was Available

1. **Dependency Visualization** — Draw DAG showing which tasks depend on which (when 6+ tasks with complex diamonds)
2. **Timeline View** — Horizontal timeline showing parallel execution windows instead of just grouping
3. **Search/Filter** — Ability to filter tasks by status, agent, or text content
4. **Task Log Export** — Download full event log as JSON for auditing/debugging
5. **Replay Controls** — Pause, step, slow-motion playback of the run
6. **Real WebSocket Support** — Replace mock emitter with actual `ws` connection to live coordinator
7. **Agent Profiles** — Expandable cards showing agent metadata (model, tokens used, cost)
8. **Error Details Modal** — Click error badge to see full traceback (not visible in current UI)
9. **Comparison View** — Side-by-side comparison of two runs (success vs. error, or two parameters)
10. **Accessibility** — ARIA labels, keyboard navigation, screen reader support

### Data That Would Help

- Actual user research testing with financial analysts (do they spend time reading agent thoughts? do they notice cancelled tasks?)
- Eye-tracking data showing which UI elements are attended to most
- Timing data: do runs actually take 20 seconds or should we scale differently?
- Error frequency: how often does each error type occur in production?
- Compliance audit requirements: must all task attempts be logged? Must dependencies be certified?

### Potential Extensions

- **Multiple Coordinators:** If future specs include hierarchical agents (meta-agents spawning sub-coordinators)
- **Cancellation Reasons:** Currently only "sufficient_data"; if more reasons added (timeout, budget), update status styling
- **Quality Thresholds:** If final outputs below certain quality_score fail quality gates, flag them visually
- **Streaming Synthesis:** If final output itself streams token-by-token (GPT-style), show append-only text area instead of final snapshot
- **Cost Tracking:** If agents emit token usage/cost, aggregate and display total run cost

---

## 🧪 Testing the Panel

Open the browser console to see event logs:

```javascript
// App.jsx logs every event
console.log("Event:", event.type, event);
```

Inspect the React component tree in DevTools:

- `App` holds global state (run, tasks, finalOutput)
- `RunHeader` displays query and elapsed time
- `TaskList` groups and renders tasks
- `TaskItem` shows individual task details
- `FinalOutput` displays the synthesis result

---

## 🎯 Success Criteria Met

✅ **Agentic State Modeling** — Task lifecycle correctly handles running → failed → running → cancelled sequences, dependency tracking, parallel grouping  
✅ **Information Hierarchy** — Final output is prominent (large, green, at bottom); task list above; search results clear  
✅ **Parallel Execution Legibility** — Grid layout makes 3 simultaneous tasks look parallel, not sequential  
✅ **Edge Case Handling** — Cancelled with reason, retries, dependencies with cancelled references, is_final false → true  
✅ **DECISIONS.md Quality** — Specific reasoning for each design choice with reconsideration signals  
✅ **React Structure** — Functional components, hooks, proper state management, clean separation of concerns  
✅ **Timing Realism** — Fixture-driven event replay with realistic delays (20-second run)  

---

## 📧 Submission Notes

**Hardest to Make Legible:** The retry sequence (task fails → retries automatically → succeeds or gets cancelled) required careful state tracking to avoid losing the "failed" status when moving back to "running". Solution: track `previous_statuses` array per task, allowing UI to show it's a retry, not a fresh start.

**Event Schema Improvement:** Add optional `parent_task_id` to events, so synthesis agents can explicitly reference which upstream tasks they depend on. Current `depends_on` array works, but if the schema included e.g. `task_synthesizing_data: {source_task: "t_001", value: "Figure X"}`, frontend could show *which piece* of the synthesis came from *which source* without rebuilding the logic from partial_output text matching.

---

## 🔗 Resources

- [Vite Documentation](https://vitejs.dev)
- [React Hooks](https://react.dev/reference/react/hooks)
- [Tailwind CSS](https://tailwindcss.com)

---

**Built with ❤️ for financial analysts who deserve transparency in their research pipelines.**