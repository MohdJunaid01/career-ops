"use client";

import { useMemo, useState } from "react";
import {
  Background,
  Controls,
  Handle,
  Position,
  ReactFlow,
  type Edge,
  type Node,
  type NodeProps,
} from "@xyflow/react";
import { Check, ExternalLink, Lock, Play, Unlock } from "lucide-react";
import type {
  CareerDomain,
  MilestoneStatus,
  ProjectSubmission,
  RoadmapMilestone,
  RoadmapPlan,
} from "@/lib/domain-config";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface MilestoneNodeData extends Record<string, unknown> {
  milestone: RoadmapMilestone;
  index: number;
  unlocked: boolean;
  selected: boolean;
}

function MilestoneFlowNode({ data }: NodeProps<Node<MilestoneNodeData>>) {
  const { milestone, index, unlocked, selected } = data;
  const isDone = milestone.status === "completed";
  const isActive = milestone.status === "in_progress";

  return (
    <div
      className={`w-56 rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
        selected
          ? "border-[var(--accent)] bg-[var(--bg-elevated)] ring-2 ring-[var(--accent-subtle)]"
          : isDone
            ? "border-[var(--status-success)]/45 bg-[var(--bg-surface)]"
            : unlocked
              ? "border-[var(--border-default)] bg-[var(--bg-surface)] hover:border-[var(--accent-border)]"
              : "border-dashed border-[var(--border-subtle)] bg-[var(--bg-canvas)] opacity-70"
      }`}
    >
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2 !w-2 !border-[var(--border-strong)] !bg-[var(--bg-elevated)]"
      />
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
          0{index + 1} · {milestone.estimatedHours}h
        </span>
        {isDone ? (
          <Check className="h-3.5 w-3.5 text-[var(--status-success)]" />
        ) : !unlocked ? (
          <Lock className="h-3.5 w-3.5 text-[var(--text-muted)]" />
        ) : isActive ? (
          <Play className="h-3.5 w-3.5 text-[var(--accent-bright)]" />
        ) : (
          <Unlock className="h-3.5 w-3.5 text-[var(--text-secondary)]" />
        )}
      </div>
      <p className="mt-1 line-clamp-2 text-xs font-semibold leading-snug text-[var(--text-primary)]">
        {milestone.title}
      </p>
      <p className="mt-1 truncate font-mono text-[10px] text-[var(--text-muted)]">
        {milestone.weekRange}
      </p>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2 !w-2 !border-[var(--border-strong)] !bg-[var(--bg-elevated)]"
      />
    </div>
  );
}

const NODE_TYPES = { milestoneNode: MilestoneFlowNode };

function isMilestoneUnlocked(milestones: RoadmapMilestone[], idx: number): boolean {
  if (idx < 2) return true;
  return milestones[idx - 2]?.status === "completed";
}

export function SkillTreeOverview({
  roadmap,
  domain,
  projects,
  linkedMilestoneId,
  onMilestoneStatusChange,
  onJumpToProjects,
}: {
  roadmap: RoadmapPlan;
  domain: CareerDomain;
  projects: ProjectSubmission[];
  linkedMilestoneId?: string;
  onMilestoneStatusChange: (milestoneId: string, status: MilestoneStatus) => void;
  onJumpToProjects: () => void;
}) {
  const milestones = roadmap.milestones;
  const [selectedId, setSelectedId] = useState<string>(
    linkedMilestoneId ?? milestones[0]?.id ?? ""
  );

  const selectedMilestone =
    milestones.find((m) => m.id === selectedId) ?? milestones[0];

  const { nodes, edges } = useMemo(() => {
    const builtNodes: Array<Node<MilestoneNodeData>> = milestones.map((m, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      return {
        id: m.id,
        type: "milestoneNode",
        position: { x: col * 265 + 24, y: row * 136 + 20 },
        data: {
          milestone: m,
          index: idx,
          unlocked: isMilestoneUnlocked(milestones, idx),
          selected: m.id === selectedMilestone?.id,
        },
        draggable: false,
      };
    });

    const builtEdges: Edge[] = [];
    for (let i = 2; i < milestones.length; i++) {
      const source = milestones[i - 2];
      const target = milestones[i];
      const active = source.status === "completed";
      builtEdges.push({
        id: `${source.id}->${target.id}`,
        source: source.id,
        target: target.id,
        animated: active && target.status !== "completed",
        style: {
          stroke: active ? "var(--accent)" : "var(--border-default)",
          strokeWidth: active ? 2 : 1.5,
          strokeDasharray: active ? undefined : "4 4",
        },
      });
    }

    return { nodes: builtNodes, edges: builtEdges };
  }, [milestones, selectedMilestone?.id]);

  const selectedIdx = milestones.findIndex((m) => m.id === selectedMilestone?.id);
  const selectedUnlocked =
    selectedIdx >= 0 ? isMilestoneUnlocked(milestones, selectedIdx) : true;
  const linkedProject = projects.find((p) => p.milestoneId === selectedMilestone?.id);

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      {/* Interactive React Flow Graph */}
      <Card className="overflow-hidden">
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] py-3">
          <div>
            <CardTitle>{domain} Prerequisite Graph</CardTitle>
            <p className="text-[11px] text-[var(--text-muted)]">
              Click any milestone node to inspect deliverables, skills, and status.
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1">
              <Check className="h-3 w-3 text-[var(--status-success)]" /> Done
            </span>
            <span className="inline-flex items-center gap-1">
              <Unlock className="h-3 w-3 text-[var(--accent-bright)]" /> Open
            </span>
            <span className="inline-flex items-center gap-1">
              <Lock className="h-3 w-3" /> Locked
            </span>
          </div>
        </CardHeader>

        <div className="h-[420px] w-full bg-[var(--bg-canvas)]">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            onNodeClick={(_, node) => setSelectedId(node.id)}
            proOptions={{ hideAttribution: true }}
          >
            <Background color="var(--border-subtle)" gap={20} size={1} />
            <Controls showInteractive={false} />
          </ReactFlow>
        </div>

        {/* Accessible Keyboard Fallback List */}
        <div className="flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
          {milestones.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedId(m.id)}
              className={`rounded-md border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                m.id === selectedMilestone?.id
                  ? "border-[var(--accent-border)] bg-[var(--accent-subtle)] text-[var(--accent-bright)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              {idx + 1}. {m.status === "completed" ? "✓ " : ""}
              {m.title.slice(0, 22)}
              {m.title.length > 22 ? "…" : ""}
            </button>
          ))}
        </div>
      </Card>

      {/* Selected Milestone Inspector */}
      {selectedMilestone && (
        <Card className="flex flex-col justify-between">
          <CardHeader className="border-b border-[var(--border-subtle)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge
                variant={
                  selectedMilestone.status === "completed"
                    ? "success"
                    : selectedUnlocked
                      ? "accent"
                      : "neutral"
                }
              >
                {selectedMilestone.status === "completed"
                  ? "Completed"
                  : selectedUnlocked
                    ? selectedMilestone.status === "in_progress"
                      ? "In Progress"
                      : "Unlocked"
                    : "Locked by Prerequisite"}
              </Badge>
              <span className="font-mono text-xs text-[var(--text-muted)]">
                {selectedMilestone.weekRange} · {selectedMilestone.estimatedHours}h
              </span>
            </div>
            <CardTitle className="mt-2 text-lg leading-snug">
              {selectedMilestone.title}
            </CardTitle>
            <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
              {selectedMilestone.description}
            </p>
          </CardHeader>

          <CardContent className="space-y-4 pt-4 text-xs">
            <div className="rounded-lg border border-[var(--accent-border)] bg-[var(--accent-subtle)] p-3">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[var(--accent-bright)]">
                Deliverable
              </p>
              <p className="mt-1 text-[var(--text-primary)]">
                {selectedMilestone.deliverable}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Skills Unlocked
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedMilestone.skillsGained.map((skill) => (
                  <Badge key={skill} variant="neutral">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2">
              <span className="text-[var(--text-secondary)]">
                {selectedMilestone.resourceTitle}
              </span>
              <Badge variant="neutral">{selectedMilestone.resourceCost}</Badge>
            </div>

            {linkedProject && (
              <div className="rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2">
                Linked project rubric:{" "}
                <strong className="font-mono">{linkedProject.totalScore}/100</strong>{" "}
                ({linkedProject.passed ? "Passed" : "Needs work"})
              </div>
            )}

            <div className="space-y-2 border-t border-[var(--border-subtle)] pt-3">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                Update Milestone Status
              </p>
              <div className="grid grid-cols-3 gap-2">
                {(["todo", "in_progress", "completed"] as const).map((status) => (
                  <Button
                    key={status}
                    size="sm"
                    variant={
                      selectedMilestone.status === status ? "accent" : "secondary"
                    }
                    onClick={() =>
                      onMilestoneStatusChange(selectedMilestone.id, status)
                    }
                  >
                    {status === "todo"
                      ? "To Do"
                      : status === "in_progress"
                        ? "Active"
                        : "Complete"}
                  </Button>
                ))}
              </div>

              <Button
                size="sm"
                variant="ghost"
                className="w-full justify-between"
                onClick={onJumpToProjects}
              >
                <span>Submit GitHub Repo Rubric in Projects</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
