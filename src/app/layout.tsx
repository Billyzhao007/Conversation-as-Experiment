import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CaE — 对话即实验",
  description: "多轮 LLM 对话的假设探索工作台",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN">
      <body className="h-screen overflow-hidden bg-cae-bg">{children}</body>
    </html>
  );
}
