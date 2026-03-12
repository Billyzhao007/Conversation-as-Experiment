"use client";

import { useConversationStore } from "@/store/conversationStore";
import CompareView from "./CompareView";
import DiagnoseView from "./DiagnoseView";
import SearchView from "./SearchView";
import ConsistencyView from "./ConsistencyView";
import { X, ArrowLeftRight, Stethoscope, Search, ShieldCheck } from "lucide-react";
import { AnalysisTab } from "@/types";

const TABS: { id: AnalysisTab; label: string; icon: React.ReactNode }[] = [
  { id: "compare", label: "对比分析", icon: <ArrowLeftRight size={13} /> },
  { id: "search", label: "搜索", icon: <Search size={13} /> },
  { id: "diagnose", label: "问题诊断", icon: <Stethoscope size={13} /> },
  { id: "consistency", label: "一致性检查", icon: <ShieldCheck size={13} /> },
];

export default function AnalysisPanel() {
  const { analysisTab, analysisPanelOpen, setAnalysisTab, setAnalysisPanelOpen } =
    useConversationStore();

  if (!analysisPanelOpen) return null;

  return (
    <div className="animate-panel-up border-t border-gray-200 bg-white flex flex-col" style={{ height: "35%" }}>
      <div className="flex items-center border-b border-gray-100 px-3 shrink-0">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-medium border-b-2 transition-colors
              ${analysisTab === tab.id
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-400 hover:text-gray-600"
              }`}
            onClick={() => setAnalysisTab(tab.id)}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
        <div className="flex-1" />
        <button
          className="p-1.5 rounded-lg text-gray-300 hover:text-gray-500 hover:bg-gray-100"
          onClick={() => setAnalysisPanelOpen(false)}
          title="关闭"
        >
          <X size={14} />
        </button>
      </div>

      <div className="flex-1 overflow-hidden">
        {analysisTab === "compare" && <CompareView />}
        {analysisTab === "diagnose" && <DiagnoseView />}
        {analysisTab === "search" && <SearchView />}
        {analysisTab === "consistency" && <ConsistencyView />}
      </div>
    </div>
  );
}
