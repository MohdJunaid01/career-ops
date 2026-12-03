"use client";

import { useState } from "react";
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  Compass,
  FolderGit2,
  Lock,
  Play,
  Sparkles,
  Stethoscope,
  Unlock,
} from "lucide-react";
import type {
  CareerDomain,
  MilestoneStatus,
  ProjectSubmission,
  RoadmapMilestone,
  RoadmapPlan,
} from "@/lib/schemas";

interface SkillTreeOverviewProps {
  roadmap: RoadmapPlan;
  domain: CareerDomain;
  projects: ProjectSubmission[];
  percentComplete: number;
  onMilestoneStatusChange: (milestoneId: string, status: MilestoneStatus) => void;
  onJumpToProjects: () => void;
}

type NodeState = "completed" | "active" | "available" | "locked";

interface TreeNode extends RoadmapMilestone {
  tierIndex: number;
  nodeState: NodeState;
  prerequisitesText: string;
  xPercent: number;
  yPx: number;
}

function getDomainIcon(
  domain: CareerDomain,
  tierIndex: number
): React.ComponentType<{ className?: string }> {
  if (domain === "Medicine") {
    return tierIndex === 0 ? BookOpen : tierIndex === 1 ? Stethoscope : Sparkles;
  }
  if (domain === "Commerce") {
    return tierIndex === 0 ? BookOpen : tierIndex === 1 ? Briefcase : Sparkles;
  }
  if (domain === "Exploring") {
    return Compass;
  }
  return tierIndex === 0 ? Code2 : tierIndex === 1 ? FolderGit2 : Sparkles;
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

  const totalTiers = Math.max(1, tierGroups.length);
  const rowStep = 135;
  const topPad = 78;
  const svgHeight = topPad + totalTiers * rowStep + 40;

  const nodes: TreeNode[] = [];
  const tiers: Array<{ phase: string; tierIndex: number; nodes: TreeNode[] }> = [];

  for (let t = 0; t < tierGroups.length; t++) {
    const group = tierGroups[t];
    const prevTier = t > 0 ? tierGroups[t - 1] : null;
    const prereqsMet =
      !prevTier || prevTier.items.every((item) => item.status === "completed");

    // Bottom-to-top tree growth (Tier 1 near root bottom, highest tier near crown top)
    const yPx = svgHeight - (topPad + t * rowStep);
    const count = group.items.length;
    const tierNodes: TreeNode[] = [];

    for (let i = 0; i < count; i++) {
      const m = group.items[i];
      const xPercent = count === 1 ? 50 : 20 + (i / (count - 1)) * 60;
      const nodeState: NodeState =
        m.status === "completed"
          ? "completed"
          : m.status === "in_progress"
            ? "active"
            : prereqsMet
              ? "available"
              : "locked";

      const prerequisitesText = prevTier
        ? `Requires completion of ${prevTier.phase} (${prevTier.items.map((x) => x.title).join("; ")})`
        : "Starter tier — no prior milestones required";

      const treeNode: TreeNode = {
        ...m,
        tierIndex: t,
        nodeState,
        prerequisitesText,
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

  const edges: Array<{ from: TreeNode; to: TreeNode; unlocked: boolean }> = [];
  for (let t = 0; t < tiers.length - 1; t++) {
    const lower = tiers[t].nodes;
    const upper = tiers[t + 1].nodes;
    const tierUnlocked = lower.every((n) => n.status === "completed");
    for (let uIdx = 0; uIdx < upper.length; uIdx++) {
      const parent = lower[Math.min(uIdx, lower.length - 1)];
      edges.push({
        from: parent,
        to: upper[uIdx],
        unlocked: tierUnlocked || upper[uIdx].status !== "todo",
      });
    }
  }

  return { nodes, edges, tiers, svgHeight };
}

export function SkillTreeOverview({
  roadmap,
  domain,
  projects,
  percentComplete,
  onMilestoneStatusChange,
  onJumpToProjects,
}: SkillTreeOverviewProps) {
  const layout = computeTreeLayout(roadmap.milestones);
  const defaultSelected =
    layout.nodes.find((n) => n.nodeState === "active") ??
    layout.nodes.find((n) => n.nodeState === "available") ??
    layout.nodes[0];

  const [selectedId, setSelectedId] = useState<string>(defaultSelected?.id ?? "");
  const selectedNode =
    layout.nodes.find((n) => n.id === selectedId) ?? defaultSelected;

  if (!selectedNode) return null;

  const badgeForState = (st: NodeState) => {
    if (st === "completed") {
      return {
        label: "Completed",
        shapeClass: "border-emerald-400 bg-emerald-500/20 text-emerald-200",
        ringClass:
          "border-2 border-emerald-400 bg-[#0d2420] text-emerald-300 shadow-[0_0_16px_rgba(52,211,153,0.4)]",
      };
    }
    if (st === "active") {
      return {
        label: "In Progress",
        shapeClass: "border-teal-300 bg-teal-500/20 text-teal-100",
        ringClass:
          "border-2 border-teal-300 bg-[#0d282b] text-teal-200 shadow-[0_0_18px_rgba(45,212,191,0.45)]",
      };
    }
    if (st === "available") {
      return {
        label: "Available",
        shapeClass: "border-emerald-300/70 bg-emerald-950/60 text-emerald-200",
        ringClass:
          "border-2 border-emerald-300/80 bg-[#0b1b1e] text-emerald-200 shadow-[0_0_10px_rgba(52,211,153,0.22)]",
      };
    }
    return {
      label: "Locked (Prereq)",
      shapeClass: "border-dashed border-slate-500 bg-slate-900/80 text-slate-300",
      ringClass:
        "border-2 border-dashed border-slate-600 bg-[#10151b] text-slate-400",
    };
  };

  const selectedBadge = badgeForState(selectedNode.nodeState);
  const selectedProjectPass = projects.some(
    (p) => p.milestoneId === selectedNode.id && p.passed
  );

  return (
    <div className="grid gap-5 lg:grid-cols-5">
      {/* Dark Game-Style Skill Tree Canvas (Restrained Glow Limited Here) */}
      <div className="relative overflow-hidden rounded-2xl border border-emerald-900/60 bg-[radial-gradient(circle_at_50%_85%,#0e2b27_0%,#091216_52%,#060a0d_100%)] p-5 text-slate-100 shadow-md lg:col-span-3">
        {/* Progress Header */}
        <div className="relative z-10 flex flex-col gap-2 border-b border-emerald-900/50 pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-widest text-emerald-300/80">
              {domain} Skill Tree · Interactive Progression
            </div>
            <div className="mt-1 flex items-center gap-3">
              <div className="h-2.5 w-44 overflow-hidden rounded-full border border-emerald-500/40 bg-slate-950">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-300 transition-all duration-300"
                  style={{ width: `${percentComplete}%` }}
                />
              </div>
              <span className="text-xs font-bold text-emerald-200">
                Path Progress: {percentComplete}%
              </span>
            </div>
          </div>

          {/* Accessible Shape + Text Legend */}
          <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400 bg-emerald-500/15 px-2 py-0.5 text-emerald-200">
              <CheckCircle2 className="h-3 w-3" />
              Completed
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/80 bg-emerald-950/60 px-2 py-0.5 text-emerald-200">
              <Unlock className="h-3 w-3" />
              Available
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-dashed border-slate-500 bg-slate-900/80 px-2 py-0.5 text-slate-300">
              <Lock className="h-3 w-3" />
              Locked
            </span>
          </div>
        </div>

        {/* Desktop Branching SVG + Circular Nodes */}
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
              <filter id="mint-branch-glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="1.1" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Root trunk */}
            <path
              d={`M 50 ${layout.svgHeight} Q 50 ${layout.svgHeight - 35} 50 ${layout.tiers[0]?.nodes[0]?.yPx ?? layout.svgHeight - 60}`}
              fill="none"
              stroke="#34d399"
              strokeWidth="0.9"
              strokeOpacity="0.65"
              filter="url(#mint-branch-glow)"
            />
            {layout.edges.map((edge, idx) => {
              const midY = (edge.from.yPx + edge.to.yPx) / 2;
              const d = `M ${edge.from.xPercent} ${edge.from.yPx} C ${edge.from.xPercent} ${midY}, ${edge.to.xPercent} ${midY}, ${edge.to.xPercent} ${edge.to.yPx}`;
              return (
                <path
                  key={`${edge.from.id}-${edge.to.id}-${idx}`}
                  d={d}
                  fill="none"
                  stroke={edge.unlocked ? "#34d399" : "#475569"}
                  strokeWidth={edge.unlocked ? "0.75" : "0.5"}
                  strokeDasharray={edge.unlocked ? undefined : "2 2"}
                  strokeOpacity={edge.unlocked ? "0.8" : "0.55"}
                  filter={edge.unlocked ? "url(#mint-branch-glow)" : undefined}
                />
              );
            })}
          </svg>

          {layout.nodes.map((node) => {
            const Icon = getDomainIcon(domain, node.tierIndex);
            const st = badgeForState(node.nodeState);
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
                  aria-label={`${node.title}, ${node.phase}, status ${st.label}`}
                  className={`group flex flex-col items-center focus:outline-none`}
                >
                  <span
                    className={`relative flex h-14 w-14 items-center justify-center rounded-full transition-transform group-hover:scale-105 group-focus-visible:ring-2 group-focus-visible:ring-emerald-300 ${st.ringClass} ${
                      isSelected ? "scale-110 ring-2 ring-white/80" : ""
                    }`}
                  >
                    <Icon className="h-6 w-6" />
                    <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-slate-900 bg-slate-950 text-emerald-300">
                      {node.nodeState === "completed" ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                      ) : node.nodeState === "active" ? (
                        <Play className="h-3 w-3 text-teal-300" />
                      ) : node.nodeState === "available" ? (
                        <Unlock className="h-3 w-3 text-emerald-300" />
                      ) : (
                        <Lock className="h-3 w-3 text-slate-400" />
                      )}
                    </span>
                  </span>
                  <span className="mt-1.5 max-w-[130px] truncate rounded bg-slate-950/90 px-2 py-0.5 text-[11px] font-semibold text-slate-100 ring-1 ring-emerald-900/60">
                    {node.title}
                  </span>
                  <span
                    className={`mt-0.5 rounded-full border px-1.5 py-0 text-[9px] font-bold uppercase ${st.shapeClass}`}
                  >
                    {st.label}
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Readable Mobile Vertical Skill-Tree Layout */}
        <div className="mt-4 space-y-4 md:hidden">
          {layout.tiers.map((tier) => (
            <div
              key={tier.phase}
              className="space-y-2.5 border-l-2 border-emerald-500/40 pl-3.5"
            >
              <div className="text-[11px] font-bold uppercase tracking-wide text-emerald-300">
                Tier {tier.tierIndex + 1} · {tier.phase}
              </div>
              {tier.nodes.map((node) => {
                const Icon = getDomainIcon(domain, node.tierIndex);
                const st = badgeForState(node.nodeState);
                const isSelected = selectedNode.id === node.id;

                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    aria-pressed={isSelected}
                    className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition ${
                      isSelected
                        ? "border-emerald-400 bg-emerald-950/50"
                        : "border-emerald-900/50 bg-slate-950/60"
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${st.ringClass}`}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-slate-100">
                        {node.title}
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span
                          className={`rounded-full border px-2 py-0.5 font-bold ${st.shapeClass}`}
                        >
                          {st.label}
                        </span>
                        <span className="text-slate-400">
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

      {/* Selected Node Requirements & Next Action Inspector (Light Mode Card) */}
      <aside
        aria-label="Selected Skill Tree Node Details"
        className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700">
              Tier {selectedNode.tierIndex + 1} · {selectedNode.phase}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                selectedNode.nodeState === "completed"
                  ? "bg-emerald-100 text-emerald-900"
                  : selectedNode.nodeState === "active"
                    ? "bg-teal-100 text-teal-900"
                    : selectedNode.nodeState === "available"
                      ? "bg-sky-100 text-sky-900"
                      : "border border-dashed border-slate-400 bg-slate-100 text-slate-700"
              }`}
            >
              {selectedNode.nodeState === "completed" ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : selectedNode.nodeState === "locked" ? (
                <Lock className="h-3 w-3" />
              ) : (
                <Unlock className="h-3 w-3" />
              )}
              {selectedBadge.label}
            </span>
          </div>

          <div>
            <h4 className="text-base font-semibold text-slate-900">
              {selectedNode.title}
            </h4>
            <p className="mt-1 text-xs text-slate-600">
              {selectedNode.description}
            </p>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
            <div>
              <span className="font-semibold text-slate-800">
                Prerequisites / Requirements:{" "}
              </span>
              <span className="text-slate-700">
                {selectedNode.prerequisitesText}
              </span>
            </div>
            <div>
              <span className="font-semibold text-slate-800">
                Deliverable:{" "}
              </span>
              <span className="text-slate-700">{selectedNode.deliverable}</span>
            </div>
            <div>
              <span className="font-semibold text-slate-800">Resource: </span>
              <span className="text-slate-700">
                {selectedNode.resourceTitle} ({selectedNode.resourceCost})
              </span>
            </div>
            <div>
              <span className="font-semibold text-slate-800">Effort: </span>
              <span className="text-slate-700">
                {selectedNode.weekRange} · {selectedNode.estimatedHours} hrs
              </span>
            </div>
          </div>

          <div>
            <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              Skills Unlocked
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {selectedNode.skillsGained.map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-medium text-slate-700"
                >
                  +{s}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-3 text-xs text-teal-950">
            <strong>Next Action: </strong>
            {selectedNode.nodeState === "completed"
              ? selectedProjectPass
                ? "Completed and verified via project rubric. Move to the next unlocked tier."
                : "Milestone completed. Optionally submit a GitHub repo in Projects for rubric scoring."
              : selectedNode.nodeState === "locked"
                ? `Complete earlier tier prerequisites first, or review ${selectedNode.resourceTitle} early.`
                : `Work on "${selectedNode.deliverable}" (${selectedNode.estimatedHours}h) or evaluate a linked repo in Projects.`}
          </div>
        </div>

        <div className="mt-5 space-y-2 border-t border-slate-100 pt-4">
          <div className="grid grid-cols-3 gap-1.5">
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
                    onClick={() =>
                      onMilestoneStatusChange(selectedNode.id, statusOpt)
                    }
                    className={`rounded-lg px-2.5 py-2 text-xs font-semibold transition ${
                      active
                        ? statusOpt === "completed"
                          ? "bg-emerald-700 text-white"
                          : statusOpt === "in_progress"
                            ? "bg-teal-700 text-white"
                            : "bg-slate-900 text-white"
                        : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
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
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
          >
            <FolderGit2 className="h-3.5 w-3.5 text-teal-700" />
            Evaluate Linked Repo in Projects Tab
          </button>
        </div>
      </aside>
    </div>
  );
}
