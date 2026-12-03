"use client";

import { useState } from "react";
import {
  ArrowRight,
  Check,
  FolderGit2,
  Lock,
  Play,
  Unlock,
} from "lucide-react";
import {
  FOCUS_RING,
  type CareerDomain,
  type MilestoneStatus,
  type ProjectSubmission,
  type RoadmapMilestone,
  type RoadmapPlan,
} from "@/lib/domain-config";

interface SkillTreeOverviewProps {
  initialMilestoneId?: string;
  roadmap: RoadmapPlan;
  domain: CareerDomain;
  projects: ProjectSubmission[];
  onMilestoneStatusChange: (milestoneId: string, status: MilestoneStatus) => void;
  onJumpToProjects: () => void;
}

type NodeState = "completed" | "active" | "available" | "locked";

interface TreeNode extends RoadmapMilestone {
  indexNum: number;
  tierIndex: number;
  nodeState: NodeState;
  prerequisitesText: string;
  nextTitle: string;
  xPercent: number;
  yPx: number;
}

function computeTreeLayout(milestones: RoadmapMilestone[]): {
  nodes: TreeNode[];
  edges: Array<{ from: TreeNode; to: TreeNode; unlocked: boolean }>;
  tiers: Array<{ phase: string; tierIndex: number; nodes: TreeNode[] }>;
  svgHeight: number;
} {
  const phaseOrder: string[] = [];
  for (const m of milestones) {
    if (!phaseOrder.includes(m.phase)) {
      phaseOrder.push(m.phase);
    }
  }

  const tierGroups = phaseOrder.map((phase, idx) => ({
    phase,
    tierIndex: idx,
    items: milestones.filter((m) => m.phase === phase),
  }));

  const rowStep = 128;
  const topPad = 64;
  const svgHeight = topPad + Math.max(1, tierGroups.length) * rowStep + 20;

  const nodes: TreeNode[] = [];
  const tiers: Array<{ phase: string; tierIndex: number; nodes: TreeNode[] }> = [];
  let runningNum = 1;

  for (let t = 0; t < tierGroups.length; t++) {
    const group = tierGroups[t];
    const prevTier = t > 0 ? tierGroups[t - 1] : null;
    const prereqsMet =
      !prevTier || prevTier.items.every((item) => item.status === "completed");

    // Top-to-bottom branching flow matching reference top-right tree (Foundations at top -> Readiness at bottom)
    const yPx = topPad + t * rowStep;
    const count = group.items.length;
    const tierNodes: TreeNode[] = [];

    for (let i = 0; i < count; i++) {
      const m = group.items[i];
      const xPercent = count === 1 ? 50 : count === 2 ? (i === 0 ? 28 : 72) : 20 + (i / (count - 1)) * 60;
      const nodeState: NodeState =
        m.status === "completed"
          ? "completed"
          : m.status === "in_progress"
            ? "active"
            : prereqsMet
              ? "available"
              : "locked";

      const prerequisitesText = prevTier
        ? `${prevTier.phase} (${prevTier.items.map((x) => x.title).join(", ")})`
        : "None (Starter tier)";

      const treeNode: TreeNode = {
        ...m,
        indexNum: runningNum++,
        tierIndex: t,
        nodeState,
        prerequisitesText,
        nextTitle: "Final milestone in path",
        xPercent,
        yPx,
      };
      nodes.push(treeNode);
      tierNodes.push(treeNode);
    }

    tiers.push({
      phase: group.phase,
      tierIndex: t,
      nodes: tierNodes,
    });
  }

  // Assign nextTitle
  for (let i = 0; i < nodes.length - 1; i++) {
    nodes[i].nextTitle = `${nodes[i + 1].indexNum}. ${nodes[i + 1].title}`;
  }

  const edges: Array<{ from: TreeNode; to: TreeNode; unlocked: boolean }> = [];
  for (let t = 0; t < tiers.length - 1; t++) {
    const upper = tiers[t].nodes;
    const lower = tiers[t + 1].nodes;
    const tierUnlocked = upper.every((n) => n.status === "completed");

    for (let u = 0; u < upper.length; u++) {
      for (let l = 0; l < lower.length; l++) {
        // Connect cleanly across adjacent branch slots without noisy clutter
        if (upper.length === 1 || lower.length === 1 || u === l) {
          edges.push({
            from: upper[u],
            to: lower[l],
            unlocked: tierUnlocked || lower[l].status !== "todo",
          });
        }
      }
    }
  }

  return { nodes, edges, tiers, svgHeight };
}

export function SkillTreeOverview({
  initialMilestoneId,
  roadmap,
  domain,
  projects,
  onMilestoneStatusChange,
  onJumpToProjects,
}: SkillTreeOverviewProps) {
  const layout = computeTreeLayout(roadmap.milestones);
  const defaultSelected =
    layout.nodes.find((n) => n.nodeState === "active") ??
    layout.nodes.find((n) => n.nodeState === "available") ??
    layout.nodes[0];

  const [selectedId, setSelectedId] = useState<string>(initialMilestoneId ?? defaultSelected?.id ?? "");
  const selectedNode =
    layout.nodes.find((n) => n.id === selectedId) ?? defaultSelected;

  if (!selectedNode) return null;

  const badgeMeta = (st: NodeState) => {
    if (st === "completed") {
      return {
        label: "Completed",
        nodeClass: "border-2 border-white bg-[#0C2042] text-white",
        pillClass: "border border-white bg-white text-black",
      };
    }
    if (st === "active") {
      return {
        label: "In Progress",
        nodeClass: "border-2 border-white bg-[#071329] text-white",
        pillClass: "border border-white/60 bg-[#0C2042] text-white",
      };
    }
    if (st === "available") {
      return {
        label: "Unlocked",
        nodeClass: "border border-white/65 bg-[#071329]/80 text-white",
        pillClass: "border border-white/35 bg-[#071329] text-white/90",
      };
    }
    return {
      label: "Locked",
      nodeClass: "border border-dashed border-white/30 bg-black text-white/50",
      pillClass: "border border-dashed border-white/30 bg-black text-white/60",
    };
  };

  const selectedMeta = badgeMeta(selectedNode.nodeState);
  const selectedProjectPass = projects.some(
    (p) => p.milestoneId === selectedNode.id && p.passed
  );

  return (
    <div className="grid gap-5 lg:grid-cols-12">
      {/* Left: Branching Prerequisite Node Tree */}
      <div className="co-surface-panel min-w-0 rounded-xl border border-white/12 p-4 sm:p-5 lg:col-span-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div className="text-xs font-semibold uppercase tracking-wider text-white/65">
            {domain} Prerequisite Graph
          </div>
          <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-xl border border-white bg-white px-2 py-0.5 text-black">
              <Check className="h-3 w-3" />
              Completed
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl border border-white/40 bg-[#0C2042] px-2 py-0.5 text-white">
              <Unlock className="h-3 w-3" />
              Unlocked
            </span>
            <span className="inline-flex items-center gap-1 rounded-xl border border-dashed border-white/30 bg-black px-2 py-0.5 text-white/65">
              <Lock className="h-3 w-3" />
              Locked
            </span>
          </div>
        </div>

        {/* Desktop Directed Branching Graph */}
        <div
          className="relative mt-4 hidden md:block"
          style={{ height: `${layout.svgHeight}px` }}
        >
          <svg
            viewBox={`0 0 100 ${layout.svgHeight}`}
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <defs>
              <marker
                id="co-arrow-unlocked"
                markerWidth="5"
                markerHeight="5"
                refX="4"
                refY="2.5"
                orient="auto"
              >
                <path d="M0,0 L5,2.5 L0,5 Z" fill="rgba(255,255,255,0.75)" />
              </marker>
              <marker
                id="co-arrow-locked"
                markerWidth="5"
                markerHeight="5"
                refX="4"
                refY="2.5"
                orient="auto"
              >
                <path d="M0,0 L5,2.5 L0,5 Z" fill="rgba(255,255,255,0.28)" />
              </marker>
            </defs>
            {layout.edges.map((edge, idx) => {
              const startY = edge.from.yPx + 44;
              const endY = edge.to.yPx - 46;
              const midY = (startY + endY) / 2;
              const d = `M ${edge.from.xPercent} ${startY} C ${edge.from.xPercent} ${midY}, ${edge.to.xPercent} ${midY}, ${edge.to.xPercent} ${endY}`;
              return (
                <path
                  key={`${edge.from.id}-${edge.to.id}-${idx}`}
                  d={d}
                  fill="none"
                  stroke={
                    edge.unlocked
                      ? "rgba(255,255,255,0.65)"
                      : "rgba(255,255,255,0.24)"
                  }
                  strokeWidth={edge.unlocked ? "0.7" : "0.5"}
                  strokeDasharray={edge.unlocked ? undefined : "2 2"}
                  markerEnd={
                    edge.unlocked
                      ? "url(#co-arrow-unlocked)"
                      : "url(#co-arrow-locked)"
                  }
                />
              );
            })}
          </svg>

          {layout.nodes.map((node) => {
            const meta = badgeMeta(node.nodeState);
            const isSelected = selectedNode.id === node.id;

            return (
              <div
                key={node.id}
                style={{
                  left: `${node.xPercent}%`,
                  top: `${node.yPx}px`,
                }}
                className="absolute -translate-x-1/2 -translate-y-1/2"
              >
                <button
                  type="button"
                  onClick={() => setSelectedId(node.id)}
                  aria-pressed={isSelected}
                  aria-label={`${node.indexNum}. ${node.title}, ${node.phase}, status ${meta.label}`}
                  className={`group flex flex-col items-center rounded-xl p-1 transition duration-200 ${FOCUS_RING}`}
                >
                  <span
                    className={`relative flex h-20 w-20 flex-col items-center justify-center rounded-full px-2 text-center transition duration-200 group-hover:scale-105 ${meta.nodeClass} ${
                      isSelected ? "ring-2 ring-white ring-offset-2 ring-offset-[#050508]" : ""
                    }`}
                  >
                    <span className="text-[11px] font-bold tabular-nums">
                      {node.indexNum}
                    </span>
                    <span className="mt-0.5 line-clamp-2 text-[10px] font-medium leading-tight">
                      {node.title}
                    </span>
                    <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-white/30 bg-black text-white">
                      {node.nodeState === "completed" ? (
                        <Check className="h-3 w-3" />
                      ) : node.nodeState === "active" ? (
                        <Play className="h-2.5 w-2.5" />
                      ) : node.nodeState === "available" ? (
                        <Unlock className="h-2.5 w-2.5" />
                      ) : (
                        <Lock className="h-2.5 w-2.5 text-white/60" />
                      )}
                    </span>
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Mobile List Fallback */}
        <div className="mt-4 space-y-4 md:hidden">
          {layout.tiers.map((tier) => (
            <div
              key={tier.phase}
              className="space-y-2 border-l border-white/25 pl-3.5"
            >
              <div className="text-[11px] font-semibold uppercase tracking-wider text-white/55">
                Tier {tier.tierIndex + 1} · {tier.phase}
              </div>
              {tier.nodes.map((node) => {
                const meta = badgeMeta(node.nodeState);
                const isSelected = selectedNode.id === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    aria-pressed={isSelected}
                    aria-label={`${node.indexNum}. ${node.title}, status ${meta.label}`}
                    className={`flex w-full min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition duration-200 ${FOCUS_RING} ${
                      isSelected
                        ? "border-white/60 bg-[#0C2042]"
                        : "border-white/12 bg-black/60 hover:border-white/30"
                    }`}
                  >
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${meta.nodeClass}`}
                    >
                      {node.indexNum}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="line-clamp-2 break-words text-xs font-semibold leading-snug text-white">
                        {node.title}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[10px]">
                        <span className={`rounded-xl px-2 py-0.5 font-semibold ${meta.pillClass}`}>
                          {meta.label}
                        </span>
                        <span className="tabular-nums text-white/50">
                          {node.weekRange} · {node.estimatedHours}h
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Right: Selected Node Details Panel */}
      <aside
        aria-label="Selected Skill Tree Node Details"
        className="co-focal-panel flex min-w-0 flex-col justify-between rounded-xl border border-white/20 p-4 sm:p-6 lg:col-span-6"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h3 className="text-xl font-semibold text-white sm:text-2xl">
                {selectedNode.title}
              </h3>
              <p className="mt-1 text-xs text-white/65">
                Milestone {selectedNode.indexNum} of {layout.nodes.length} ·{" "}
                {selectedMeta.label} · {selectedNode.weekRange}
                {selectedNode.dueDate && <> · Due <time dateTime={selectedNode.dueDate}>{selectedNode.dueDate}</time></>}
              </p>
            </div>
            <span
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-semibold ${selectedMeta.pillClass}`}
            >
              {selectedNode.nodeState === "completed" ? (
                <Check className="h-3.5 w-3.5" />
              ) : selectedNode.nodeState === "locked" ? (
                <Lock className="h-3.5 w-3.5" />
              ) : (
                <Unlock className="h-3.5 w-3.5" />
              )}
              {selectedMeta.label}
            </span>
          </div>

          <p className="text-sm leading-relaxed text-white/80">
            {selectedNode.description}
          </p>

          <div className="space-y-2 border-t border-white/12 pt-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-white/60">
              Deliverable &amp; Learning Outcomes
            </h4>
            <ul className="space-y-1.5 text-xs text-white/80">
              <li>• Deliverable: {selectedNode.deliverable}</li>
              <li>
                • Resource: {selectedNode.resourceTitle} ({selectedNode.resourceCost})
              </li>
              <li>• Effort: {selectedNode.estimatedHours} hrs estimated</li>
              <li>• Skills unlocked: {selectedNode.skillsGained.join(", ")}</li>
            </ul>
          </div>

          <div className="space-y-2 border-t border-white/12 pt-4 text-xs">
            <div className="flex justify-between gap-4">
              <span className="shrink-0 font-semibold text-white/55">
                Prerequisites
              </span>
              <span className="text-right text-white/90">
                {selectedNode.prerequisitesText}
              </span>
            </div>
            <div className="flex justify-between gap-4">
              <span className="shrink-0 font-semibold text-white/55">Next</span>
              <span className="text-right text-white/90">
                {selectedNode.nextTitle}
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-white/15 bg-black/50 p-3 text-xs text-white/85">
            <strong>Next Action: </strong>
            {selectedNode.nodeState === "completed"
              ? selectedProjectPass
                ? "Completed and verified via project rubric."
                : "Completed. Optionally evaluate a linked GitHub repo in Projects."
              : selectedNode.nodeState === "locked"
                ? `Complete earlier prerequisites first (${selectedNode.prerequisitesText}).`
                : `Complete "${selectedNode.deliverable}" or submit a linked repo in Projects.`}
          </div>
        </div>

        <div className="mt-5 space-y-2.5 border-t border-white/12 pt-4">
          <div className="grid grid-cols-3 gap-2">
            {(["todo", "in_progress", "completed"] as MilestoneStatus[]).map(
              (statusOpt) => {
                const active = selectedNode.status === statusOpt;
                const label =
                  statusOpt === "todo"
                    ? "To Do"
                    : statusOpt === "in_progress"
                      ? "Active"
                      : "Complete";
                return (
                  <button
                    key={statusOpt}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      onMilestoneStatusChange(selectedNode.id, statusOpt)
                    }
                    className={`rounded-xl border px-3 py-2 text-xs font-semibold transition duration-200 ${FOCUS_RING} ${
                      active
                        ? statusOpt === "completed"
                          ? "border-white bg-white text-black"
                          : "border-white/70 bg-[#0C2042] text-white"
                        : "border-white/15 bg-black/60 text-white/75 hover:border-white/40 hover:text-white"
                    }`}
                  >
                    {label}
                  </button>
                );
              }
            )}
          </div>

          <button
            type="button"
            onClick={onJumpToProjects}
            className={`inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/25 bg-black/60 px-4 py-2 text-xs font-semibold text-white transition duration-200 hover:border-white/60 ${FOCUS_RING}`}
          >
            <FolderGit2 className="h-3.5 w-3.5" />
            Evaluate Linked Repo in Projects
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>
    </div>
  );
}
