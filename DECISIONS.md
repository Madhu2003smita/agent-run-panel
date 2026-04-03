# Design Decisions

## 1. Agent Thoughts Display

**Decision:** Agent thoughts are shown inline within task cards whenever they are populated from the event stream. They appear in a dedicated "💭 Agent Thought" section with purple styling (bg-purple-50 and purple borders) to visually distinguish them from task descriptions, tool calls, and outputs.

**Reasoning:** The target user is a financial analyst watching a live research pipeline unfold in real-time. Agent thoughts provide crucial transparency into what the coordinator and synthesis agents are reasoning before they act. In a high-stakes context (analysing Apple against competitors for investment decisions), showing the system's reasoning has two benefits: (1) it builds trust by making decisions legible, and (2) if something goes wrong, the analyst can see where the reasoning diverged from expectations. By always displaying thoughts (when present) rather than hiding them behind a toggle, we signal that this information is important and worth reading. The purple styling creates clear separation so analysts don't confuse internal reasoning with final task outputs.

**Reconsideration Signal:** If user testing with analysts shows that thoughts are overwhelming or repeatedly misread (e.g., analysts mistake agent thoughts for final output), we would introduce a toggle or "Show reasoning" accordion. Eye-tracking data showing analysts skip the purple sections entirely would force a redesign. If we discover analysts primarily want thoughts from the synthesis task only, we could filter to show only final-stage reasoning. Usage telemetry showing zero expansion of thought sections (if we add a toggle) would indicate we got the default visibility wrong.

---

## 2. Parallel Task Layout

**Decision:** Tasks with the same `parallel_group` identifier are rendered in a CSS grid (1 column on mobile, 2 on tablet, 3 on desktop) under a labeled group header with an icon "📦" and separator line. Sequential tasks remain in a vertical stack. Each parallel task card is identical in size and styling.

**Reasoning:** A purely vertical list would make three parallel tasks look sequential, destroy­ing the analyst's mental model of parallelism. By using a grid layout, we communicate *visually*: "these three happened at the same time." The label "📦 Parallel Group: peer_fetch_1" is explicit and unambiguous. Responsive breakpoints ensure the layout works on mobile (where analysts might be reading during travel) without requiring sideways scrolling. The separator line (flex-1 h-px bg-gray-200) creates breathing room between parallel and sequential sections. Grid sizing ensures no single task dominates or looks like a parent.

**Reconsideration Signal:** If analysts report difficulty matching parallel task outputs to the original peer list, we would add numbering ("Microsoft (1/3)", "Alphabet (2/3)", "Meta (3/3)") to make order explicit. If performance analysis later shows the system doesn't truly run tasks in parallel but stagger them slightly, we would add timeline bars to show actual execution windows. If the number of parallel tasks grows beyond 6-8, a single 3-column grid may feel cramped; then we'd move to a timeline or swimlane visualization. Analyst feedback like "I couldn't tell which parallel task finished first" signals we need ordering cues.

---

## 3. Partial Outputs (is_final: false)

**Decision:** Both intermediate (`is_final: false`) and final (`is_final: true`) outputs are displayed chronologically within the task card in a dedicated output section. Intermediate outputs show "⏳" and use yellow styling (bg-yellow-50 border border-yellow-200). Final outputs show "✓" and use green styling (bg-green-50 border border-green-200). Quality scores are displayed only on final outputs as "Quality: 89%".

**Reasoning:** In a data-driven research pipeline, intermediate outputs are valuable signals. When a task emits "Apple R&D: 2019 $16.2B → 2023 $29.9B (+84%)" before the final output, the analyst sees concrete progress and data integrity. This reduces the "black box" feeling. If intermediates disappeared from the UI, synthesis tasks depending on them would appear to wait invisibly. By showing all outputs chronologically, we create a narrative arc: *the agent discovered this, then refined it, then finalized it*. The color coding (yellow for "in flight", green for "confirmed") makes state transitions obvious without reading status labels. Quality scores on finals let analysts see confidence levels for critical outputs.

**Reconsideration Signal:** If analysts report feeling overwhelmed by streaming output (e.g., "Too much information", "I can't read fast enough"), we would implement a collapsible "Intermediate results" accordion that shows only the final output by default. If we find identical intermediate and final text (wasted visual space), we'd deduplicate and show only final. If quality scores are consistently near 1.0 and analysts ignore them, we'd remove or show only when below a threshold (e.g., < 0.85). Heatmap analysis of where analysts' eyes dwell would show if they're actually reading outputs or skipping them.

---

## 4. Cancelled Status with "sufficient_data" Reason

**Decision:** Tasks cancelled with reason `"sufficient_data"` are rendered with blue styling (bg-blue-100 text-blue-700 border border-blue-200), labeled "Adequate (Stopped Early)", and include the coordinator's explanatory message ("3 of 4 peers fetched. Coordinator proceeding with available data."). The task card remains in the normal task list (not hidden or marked as failed). The status badge shows "Adequate" with icon "✓".

**Reasoning:** This is not a failure—it's an efficiency optimization. The coordinator consciously decided to stop waiting and proceed with available data. An analyst reviewing this run should feel: *"The system showed good judgment by not wasting time on unnecessary data."* If we showed a red "Failed" badge or hid the task, the analyst would think "something went wrong" and lose confidence. Blue + "Adequate" + explanatory message creates a positive, intentional signal. This is especially important in financial research where analysts need to understand that the system made a *smart* decision, not a *broken* one. The message text proves the coordinator was aware of the incompleteness and made a deliberate trade-off.

**Reconsideration Signal:** If analysts misinterpret "Adequate" as underperformance ("Does this mean the data is insufficient?"), we would change the label to "Smart Stop" or "Coordinator Optimized" with a help tooltip. If compliance requirements for financial research audits demand that *every* attempted task be highlighted, we would add a summary line to the RunHeader like "5 spawned: 3 complete, 1 adequate, 1 never started." If backtesting shows that synthesis accuracy actually drops when too many peers are cancelled, we would mark these tasks differently or flag them as warnings. Analyst feedback like "I thought we were supposed to fetch all four peers" signals poor messaging and the need for a more explicit explanation.

---

## 5. Task Dependency Display

**Decision:** The `depends_on` array is displayed as plain text in the task card ("Depends on: t_001, t_002, t_003"). Tasks are rendered in the UI in the order they appear in the event stream (respecting spawn order). If a referenced dependency task is cancelled, both the dependency text and the cancelled task's status badge are visible in context, allowing the analyst to infer the resolution.

**Reasoning:** A full dependency DAG or timeline graph would over-engineer this use case. The analyst is *watching* a run unfold; they see tasks spawn and complete in narrative order. By showing the dependency text, we answer the question "What did this task wait on?" at a glance. When a synthesis task says "Depends on: t_001, t_002, t_003" and t_004 is visible above it marked "Adequate", the analyst can see: *synthesis depended on 3 tasks, the 4th was cancelled, so the system moved forward*. The narrative is legible without visual arrows. This design assumes tasks are rendered in execution order, which they are in our event stream.

**Reconsideration Signal:** If analysts report repeatedly asking "Did t_005 really wait for t_002?" or if vertical scroll distance makes it hard to see both the dependency text and the referenced task, we would move to a collapsible dependency tree or visual connector. If we introduce complex scenarios with diamond dependencies (t_005 depends on t_002 and t_004, which both depend on t_001), a textual list becomes unreadable; then a DAG is justified. If a cancelled task reference causes synthesis to fail in unexpected ways, we'd highlight incomplete dependencies visually ("⚠️ t_004 was cancelled but was depended on by t_005"). User research showing "I want to see which tasks unblocked which" would warrant a timeline or swimlane view.

---

## Summary

The design prioritizes analyst trust and legibility over engineering completeness. Key trade-offs:

- **Transparency over simplicity:** Show reasoning and intermediate states to build confidence in results.
- **Implicit ordering over explicit graphs:** Relying on execution order and grouping rather than forcing a visual graph.
- **Positive framing:** Cancelled-sufficient_data is presented as smart optimization, not failure.
- **Progressive disclosure:** Expanded sections (tool details, intermediate outputs) only when needed.

These decisions can evolve with real user feedback and compliance requirements. The foundation supports adding graphs, timelines, or other visualizations without breaking the existing structure.