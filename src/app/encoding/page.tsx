"use client";

import { useState } from "react";
import CubeNetDiagram, { SpeffzTable } from "@/components/CubeNetDiagram";

type Tab = "edge" | "corner";

export default function EncodingPage() {
  const [activeTab, setActiveTab] = useState<Tab>("edge");

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-slate-100 mb-2">编码方案</h1>
        <p className="text-slate-400">
          Speffz 编码方案 — 字母 a-x 依次标记魔方所有棱块和角块的贴纸位置。
          点击任意字母可高亮同一个棱/角块的所有贴纸。
        </p>
      </div>

      {/* Tab switcher */}
      <div className="flex gap-1 bg-slate-800 p-1 rounded-lg w-fit">
        <button
          onClick={() => setActiveTab("edge")}
          className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "edge"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          棱块编码
        </button>
        <button
          onClick={() => setActiveTab("corner")}
          className={`px-5 py-2 rounded-md text-sm font-medium transition-colors ${
            activeTab === "corner"
              ? "bg-indigo-600 text-white shadow"
              : "text-slate-400 hover:text-slate-200"
          }`}
        >
          角块编码
        </button>
      </div>

      {activeTab === "edge" && (
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-200 mb-1">棱块编码 (Edges)</h2>
            <p className="text-slate-400 text-sm">
              12 个棱块 × 2 个贴纸 = 24 个位置，字母 a-x 按面顺序标记（U→F→R→B→L→D）。
            </p>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 text-xs">
            {(["U", "F", "R", "B", "L", "D"] as const).map((face) => {
              const colors: Record<string, string> = {
                U: "#FFFFFF", F: "#009B48", R: "#B90000",
                B: "#0045AD", L: "#FF5900", D: "#FFD500",
              };
              const names: Record<string, string> = {
                U: "顶 (白)", F: "前 (绿)", R: "右 (红)",
                B: "后 (蓝)", L: "左 (橙)", D: "底 (黄)",
              };
              return (
                <div key={face} className="flex items-center gap-1.5">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: colors[face] }}
                  />
                  <span className="text-slate-400">{names[face]}</span>
                </div>
              );
            })}
          </div>

          {/* Cube Net Diagram */}
          <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
            <h3 className="text-sm font-medium text-slate-400 mb-4 uppercase tracking-wider">
              魔方展开图
            </h3>
            <CubeNetDiagram type="edge" />
          </div>

          {/* Reference Table */}
          <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
            <h3 className="text-sm font-medium text-slate-400 mb-4 uppercase tracking-wider">
              位置对照表 (点击行高亮同棱)
            </h3>
            <SpeffzTable type="edge" />
          </div>
        </section>
      )}

      {activeTab === "corner" && (
        <section className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-slate-200 mb-1">角块编码 (Corners)</h2>
            <p className="text-slate-400 text-sm">
              8 个角块 × 3 个贴纸 = 24 个位置，字母 a-x 按面顺序标记（U→F→R→B→L→D）。
            </p>
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-3 text-xs">
            {(["U", "F", "R", "B", "L", "D"] as const).map((face) => {
              const colors: Record<string, string> = {
                U: "#FFFFFF", F: "#009B48", R: "#B90000",
                B: "#0045AD", L: "#FF5900", D: "#FFD500",
              };
              const names: Record<string, string> = {
                U: "顶 (白)", F: "前 (绿)", R: "右 (红)",
                B: "后 (蓝)", L: "左 (橙)", D: "底 (黄)",
              };
              return (
                <div key={face} className="flex items-center gap-1.5">
                  <div
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: colors[face] }}
                  />
                  <span className="text-slate-400">{names[face]}</span>
                </div>
              );
            })}
          </div>

          {/* Cube Net Diagram */}
          <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
            <h3 className="text-sm font-medium text-slate-400 mb-4 uppercase tracking-wider">
              魔方展开图
            </h3>
            <CubeNetDiagram type="corner" />
          </div>

          {/* Reference Table */}
          <div className="bg-slate-900/50 border border-slate-700 rounded-xl p-6">
            <h3 className="text-sm font-medium text-slate-400 mb-4 uppercase tracking-wider">
              位置对照表 (点击行高亮同角)
            </h3>
            <SpeffzTable type="corner" />
          </div>
        </section>
      )}
    </div>
  );
}
