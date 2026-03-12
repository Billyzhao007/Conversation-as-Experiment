import { create } from "zustand";
import {
  ConversationGraph,
  ConversationNode,
  Branch,
  Edge,
  Bookmark,
  NodeID,
  BranchID,
  DiffResult,
  DiagnoseResult,
  AnalysisTab,
  ForkCondition,
  SearchResult,
  ConsistencyIssue,
} from "@/types";
import { generateId, getBranchColor } from "@/lib/utils";

interface ConversationState {
  graph: ConversationGraph;
  activeBranchId: BranchID | null;
  activeNodeId: NodeID | null;
  selectedBranchIds: BranchID[];
  analysisTab: AnalysisTab | null;
  analysisPanelOpen: boolean;
  diffResult: DiffResult | null;
  diagnoseResult: DiagnoseResult | null;
  searchResults: SearchResult[];
  searchQuery: string;
  consistencyIssues: ConsistencyIssue[];
  isLoading: boolean;
  streamingNodeId: NodeID | null;

  // Fork dialog state
  forkDialogOpen: boolean;
  forkSourceNodeId: NodeID | null;

  // Bookmark dialog state
  bookmarkDialogOpen: boolean;
  bookmarkTargetNodeId: NodeID | null;

  // Transplant state
  transplantDialogOpen: boolean;
  transplantSourceNodeId: NodeID | null;
  transplantTargetBranchId: BranchID | null;

  // Actions
  initGraph: (title: string) => void;
  addNode: (
    branchId: BranchID,
    role: "user" | "assistant",
    content: string,
    parentId?: NodeID | null
  ) => NodeID;
  updateNodeAnnotation: (
    nodeId: NodeID,
    annotation: ConversationNode["annotation"]
  ) => void;
  updateNodeContent: (nodeId: NodeID, content: string) => void;
  createBranch: (
    forkPointId: NodeID,
    label: string,
    variableTag?: string | null,
    hypothesis?: string | null
  ) => BranchID;
  setActiveBranch: (branchId: BranchID) => void;
  setActiveNode: (nodeId: NodeID) => void;
  toggleBranchSelection: (branchId: BranchID) => void;
  setSelectedBranches: (branchIds: BranchID[]) => void;
  setAnalysisTab: (tab: AnalysisTab | null) => void;
  setAnalysisPanelOpen: (open: boolean) => void;
  setDiffResult: (result: DiffResult | null) => void;
  setDiagnoseResult: (result: DiagnoseResult | null) => void;
  setSearchResults: (results: SearchResult[]) => void;
  setSearchQuery: (query: string) => void;
  setConsistencyIssues: (issues: ConsistencyIssue[]) => void;
  setIsLoading: (loading: boolean) => void;
  setStreamingNodeId: (nodeId: NodeID | null) => void;
  addBookmark: (bookmark: Bookmark) => void;
  removeBookmark: (nodeId: NodeID) => void;
  getAncestorChain: (nodeId: NodeID) => ConversationNode[];
  getNodesForBranch: (branchId: BranchID) => ConversationNode[];
  getSharedNodes: (branchId: BranchID) => ConversationNode[];
  getBranchSpecificNodes: (branchId: BranchID) => ConversationNode[];
  findCommonAncestor: (
    branchAId: BranchID,
    branchBId: BranchID
  ) => NodeID | null;
  archiveBranch: (branchId: BranchID) => void;
  renameBranch: (branchId: BranchID, name: string) => void;
  updateBranchHead: (branchId: BranchID, nodeId: NodeID) => void;

  // Dialog actions
  openForkDialog: (nodeId: NodeID) => void;
  closeForkDialog: () => void;
  openBookmarkDialog: (nodeId: NodeID) => void;
  closeBookmarkDialog: () => void;
  openTransplantDialog: (nodeId: NodeID, targetBranchId: BranchID) => void;
  closeTransplantDialog: () => void;

  setGraphTitle: (title: string) => void;
}

function createEmptyGraph(title: string): ConversationGraph {
  return {
    id: generateId(),
    title,
    created_at: Date.now(),
    nodes: {},
    edges: [],
    branches: [],
    bookmarks: [],
    scratch_pad: [],
  };
}

export const useConversationStore = create<ConversationState>((set, get) => ({
  graph: createEmptyGraph("New Conversation"),
  activeBranchId: null,
  activeNodeId: null,
  selectedBranchIds: [],
  analysisTab: null,
  analysisPanelOpen: false,
  diffResult: null,
  diagnoseResult: null,
  searchResults: [],
  searchQuery: "",
  consistencyIssues: [],
  isLoading: false,
  streamingNodeId: null,
  forkDialogOpen: false,
  forkSourceNodeId: null,
  bookmarkDialogOpen: false,
  bookmarkTargetNodeId: null,
  transplantDialogOpen: false,
  transplantSourceNodeId: null,
  transplantTargetBranchId: null,

  initGraph: (title: string) => {
    const graph = createEmptyGraph(title);
    const mainBranch: Branch = {
      id: generateId(),
      name: "Main",
      fork_point: null,
      condition_label: "Main conversation",
      variable_tag: null,
      hypothesis: null,
      status: "active",
      color: getBranchColor(0),
      created_at: Date.now(),
      head: null,
    };
    graph.branches.push(mainBranch);
    set({ graph, activeBranchId: mainBranch.id });
  },

  addNode: (branchId, role, content, parentId) => {
    const state = get();
    const graph = { ...state.graph };
    const nodes = { ...graph.nodes };
    const edges = [...graph.edges];
    const branches = graph.branches.map((b) => ({ ...b }));

    const branch = branches.find((b) => b.id === branchId);
    if (!branch) throw new Error(`Branch ${branchId} not found`);

    const resolvedParentId =
      parentId !== undefined ? parentId : branch.head;

    const branchNodes = Object.values(nodes).filter(
      (n) => n.branch_id === branchId
    );
    const sequenceIndex = branchNodes.length;

    const nodeId = generateId();
    const node: ConversationNode = {
      id: nodeId,
      branch_id: branchId,
      parent_id: resolvedParentId,
      sequence_index: sequenceIndex,
      role,
      content,
      annotation: null,
      authorship: role === "user" ? "human" : "ai",
      transplant_source: null,
      created_at: Date.now(),
      amended: false,
      pre_amend_content: null,
    };

    nodes[nodeId] = node;

    if (resolvedParentId) {
      edges.push({
        from: resolvedParentId,
        to: nodeId,
        type: "sequential",
      });
    }

    branch.head = nodeId;

    graph.nodes = nodes;
    graph.edges = edges;
    graph.branches = branches;

    set({ graph, activeNodeId: nodeId });
    return nodeId;
  },

  updateNodeAnnotation: (nodeId, annotation) => {
    const state = get();
    const graph = { ...state.graph };
    const nodes = { ...graph.nodes };
    if (nodes[nodeId]) {
      nodes[nodeId] = { ...nodes[nodeId], annotation };
      graph.nodes = nodes;
      set({ graph });
    }
  },

  updateNodeContent: (nodeId, content) => {
    const state = get();
    const graph = { ...state.graph };
    const nodes = { ...graph.nodes };
    if (nodes[nodeId]) {
      nodes[nodeId] = {
        ...nodes[nodeId],
        content,
        amended: true,
        pre_amend_content: nodes[nodeId].pre_amend_content || nodes[nodeId].content,
      };
      graph.nodes = nodes;
      set({ graph });
    }
  },

  createBranch: (forkPointId, label, variableTag, hypothesis) => {
    const state = get();
    const graph = { ...state.graph };
    const branches = [...graph.branches];
    const edges = [...graph.edges];

    const branchId = generateId();
    const branch: Branch = {
      id: branchId,
      name: label,
      fork_point: forkPointId,
      condition_label: label,
      variable_tag: variableTag ?? null,
      hypothesis: hypothesis ?? null,
      status: "active",
      color: getBranchColor(branches.length),
      created_at: Date.now(),
      head: forkPointId,
    };

    branches.push(branch);

    const existingForkEdge = edges.find(
      (e) => e.from === forkPointId && e.type === "fork"
    );
    if (!existingForkEdge) {
      // Mark this as a fork point in edges (resolved when first node is added)
    }

    graph.branches = branches;
    graph.edges = edges;
    set({ graph });
    return branchId;
  },

  setActiveBranch: (branchId) => {
    const state = get();
    const branch = state.graph.branches.find((b) => b.id === branchId);
    if (branch) {
      set({ activeBranchId: branchId, activeNodeId: branch.head });
    }
  },

  setActiveNode: (nodeId) => {
    const state = get();
    const node = state.graph.nodes[nodeId];
    if (node) {
      set({ activeNodeId: nodeId, activeBranchId: node.branch_id });
    }
  },

  toggleBranchSelection: (branchId) => {
    const state = get();
    const selected = [...state.selectedBranchIds];
    const idx = selected.indexOf(branchId);
    if (idx >= 0) {
      selected.splice(idx, 1);
    } else {
      selected.push(branchId);
    }
    set({ selectedBranchIds: selected });
  },

  setSelectedBranches: (branchIds) => set({ selectedBranchIds: branchIds }),

  setAnalysisTab: (tab) => set({ analysisTab: tab, analysisPanelOpen: tab !== null }),
  setAnalysisPanelOpen: (open) =>
    set({ analysisPanelOpen: open, analysisTab: open ? get().analysisTab : null }),
  setDiffResult: (result) => set({ diffResult: result }),
  setDiagnoseResult: (result) => set({ diagnoseResult: result }),
  setSearchResults: (results) => set({ searchResults: results }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setConsistencyIssues: (issues) => set({ consistencyIssues: issues }),
  setIsLoading: (loading) => set({ isLoading: loading }),
  setStreamingNodeId: (nodeId) => set({ streamingNodeId: nodeId }),

  addBookmark: (bookmark) => {
    const state = get();
    const graph = { ...state.graph };
    graph.bookmarks = [
      ...graph.bookmarks.filter((b) => b.node_id !== bookmark.node_id),
      bookmark,
    ];
    set({ graph });
  },

  removeBookmark: (nodeId) => {
    const state = get();
    const graph = { ...state.graph };
    graph.bookmarks = graph.bookmarks.filter((b) => b.node_id !== nodeId);
    set({ graph });
  },

  getAncestorChain: (nodeId) => {
    const state = get();
    const nodes = state.graph.nodes;
    const chain: ConversationNode[] = [];
    let current: ConversationNode | undefined = nodes[nodeId];
    while (current) {
      chain.unshift(current);
      current = current.parent_id ? nodes[current.parent_id] : undefined;
    }
    return chain;
  },

  getNodesForBranch: (branchId) => {
    const state = get();
    const branch = state.graph.branches.find((b) => b.id === branchId);
    if (!branch || !branch.head) return [];

    return state.getAncestorChain(branch.head);
  },

  getSharedNodes: (branchId) => {
    const state = get();
    const branch = state.graph.branches.find((b) => b.id === branchId);
    if (!branch || !branch.fork_point) return [];

    return state.getAncestorChain(branch.fork_point);
  },

  getBranchSpecificNodes: (branchId) => {
    const state = get();
    const allNodes = state.getNodesForBranch(branchId);
    const branch = state.graph.branches.find((b) => b.id === branchId);
    if (!branch || !branch.fork_point) return allNodes;

    const forkIdx = allNodes.findIndex((n) => n.id === branch.fork_point);
    return forkIdx >= 0 ? allNodes.slice(forkIdx + 1) : allNodes;
  },

  findCommonAncestor: (branchAId, branchBId) => {
    const state = get();
    const branchA = state.graph.branches.find((b) => b.id === branchAId);
    const branchB = state.graph.branches.find((b) => b.id === branchBId);
    if (!branchA || !branchB) return null;

    if (branchA.fork_point === branchB.fork_point) return branchA.fork_point;

    const chainA = branchA.head
      ? state.getAncestorChain(branchA.head)
      : [];
    const chainB = branchB.head
      ? state.getAncestorChain(branchB.head)
      : [];

    const setA = new Set(chainA.map((n) => n.id));
    for (let i = chainB.length - 1; i >= 0; i--) {
      if (setA.has(chainB[i].id)) return chainB[i].id;
    }
    return null;
  },

  archiveBranch: (branchId) => {
    const state = get();
    const graph = { ...state.graph };
    graph.branches = graph.branches.map((b) =>
      b.id === branchId ? { ...b, status: "archived" as const } : b
    );
    set({ graph });
  },

  renameBranch: (branchId, name) => {
    const state = get();
    const graph = { ...state.graph };
    graph.branches = graph.branches.map((b) =>
      b.id === branchId ? { ...b, name } : b
    );
    set({ graph });
  },

  updateBranchHead: (branchId, nodeId) => {
    const state = get();
    const graph = { ...state.graph };
    graph.branches = graph.branches.map((b) =>
      b.id === branchId ? { ...b, head: nodeId } : b
    );
    set({ graph });
  },

  openForkDialog: (nodeId) =>
    set({ forkDialogOpen: true, forkSourceNodeId: nodeId }),
  closeForkDialog: () =>
    set({ forkDialogOpen: false, forkSourceNodeId: null }),
  openBookmarkDialog: (nodeId) =>
    set({ bookmarkDialogOpen: true, bookmarkTargetNodeId: nodeId }),
  closeBookmarkDialog: () =>
    set({ bookmarkDialogOpen: false, bookmarkTargetNodeId: null }),
  openTransplantDialog: (nodeId, targetBranchId) =>
    set({
      transplantDialogOpen: true,
      transplantSourceNodeId: nodeId,
      transplantTargetBranchId: targetBranchId,
    }),
  closeTransplantDialog: () =>
    set({
      transplantDialogOpen: false,
      transplantSourceNodeId: null,
      transplantTargetBranchId: null,
    }),

  setGraphTitle: (title) => {
    const state = get();
    set({ graph: { ...state.graph, title } });
  },
}));
