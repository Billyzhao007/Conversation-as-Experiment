export type NodeID = string;
export type BranchID = string;

export type NodeRole = "user" | "assistant" | "system";
export type Authorship = "human" | "ai" | "ai_edited" | "transplanted";
export type EdgeType = "sequential" | "fork" | "transplant" | "revert_link";
export type BranchStatus = "active" | "archived" | "draft";
export type BookmarkCategory =
  | "decision_point"
  | "milestone"
  | "needs_revision"
  | "good_result"
  | "custom";
export type NarrativeElementType =
  | "character"
  | "fact"
  | "decision"
  | "argument"
  | "emotion";

export interface NarrativeElement {
  type: NarrativeElementType;
  value: string;
  first_introduced_in: NodeID;
}

export interface NodeAnnotation {
  title: string;
  summary: string;
  narrative_elements: NarrativeElement[];
}

export interface ConversationNode {
  id: NodeID;
  branch_id: BranchID;
  parent_id: NodeID | null;
  sequence_index: number;
  role: NodeRole;
  content: string;
  annotation: NodeAnnotation | null;
  authorship: Authorship;
  transplant_source: NodeID | null;
  created_at: number;
  amended: boolean;
  pre_amend_content: string | null;
}

export interface Edge {
  from: NodeID;
  to: NodeID;
  type: EdgeType;
}

export interface Branch {
  id: BranchID;
  name: string;
  fork_point: NodeID | null;
  condition_label: string;
  variable_tag: string | null;
  hypothesis: string | null;
  status: BranchStatus;
  color: string;
  created_at: number;
  head: NodeID | null;
}

export interface Bookmark {
  node_id: NodeID;
  label: string;
  category: BookmarkCategory;
  color: string;
}

export interface ScratchEntry {
  id: string;
  content: string;
  attached_to: NodeID | null;
  created_at: number;
}

export interface ConversationGraph {
  id: string;
  title: string;
  created_at: number;
  nodes: Record<NodeID, ConversationNode>;
  edges: Edge[];
  branches: Branch[];
  bookmarks: Bookmark[];
  scratch_pad: ScratchEntry[];
}

export interface DiffResult {
  turning_point: {
    turn_index: number;
    description: string;
  };
  outcome_divergence: {
    path_a_outcome: string;
    path_b_outcome: string;
    key_difference: string;
  };
  element_diffs: Array<{
    element: string;
    in_a: string;
    in_b: string;
    likely_cause: string;
  }>;
  tone_comparison: {
    path_a_tone: string;
    path_b_tone: string;
  };
  recommendation: string;
}

export interface DiagnoseResult {
  inflection_node_id: NodeID;
  turn_index: number;
  description: string;
  likely_cause: string;
  steps: Array<{
    node_id: NodeID;
    verdict: "good" | "bad" | "testing";
    reasoning: string;
  }>;
}

export interface ForkCondition {
  label: string;
  prompt: string;
  variable_tag?: string;
  hypothesis?: string;
}

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export type AnalysisTab = "compare" | "diagnose" | "search" | "consistency";

export interface SearchResult {
  node_id: NodeID;
  branch_id: BranchID;
  branch_name: string;
  branch_color: string;
  turn_index: number;
  snippet: string;
  match_context: string;
}

export interface ConsistencyIssue {
  severity: "error" | "warning";
  description: string;
  nodes: Array<{
    node_id: NodeID;
    branch_id: BranchID;
    branch_name: string;
    turn_index: number;
  }>;
}
