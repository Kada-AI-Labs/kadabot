// Ported from Rakazo e64d73292179c16b29e4282b4ce6255e6e05d8be (Apache-2.0). See third_party/Rakazo/CHAT-UI-SOURCES.json.
import type { ReactNode } from "react";
import { createContext, useContext } from "react";
import type { TableSortDirection } from "./table-utils";

/** Every user-visible string the markdown renderer draws itself. */
export type MarkdownCopy = {
  /** Shared confirmation for every copy button. */
  copied: string;
  copyCode: string;
  copyDiagramSource: string;
  /** Scrollable regions and the expanded dialog's title. */
  table: string;
  markdownTable: string;
  /** Gutter column header. */
  row: string;
  noRows: string;
  previousPage: string;
  nextPage: string;
  copyRows: string;
  downloadCsv: string;
  expandTable: string;
  closeTable: string;
  sortCleared: string;
  pageOf: (page: number, count: number) => string;
  rowCount: (count: number) => string;
  rowRange: (from: number, to: number, total: number) => string;
  columnFallback: (index: number) => string;
  columnDuplicate: (header: string, index: number) => string;
  columnCollision: (label: string) => string;
  sortBy: (column: string) => string;
  sortedBy: (column: string, direction: TableSortDirection) => string;
};

export const defaultMarkdownCopy: MarkdownCopy = {
  copied: "已复制",
  copyCode: "复制代码",
  copyDiagramSource: "复制图表源码",
  table: "表格",
  markdownTable: "Markdown 表格",
  row: "行",
  noRows: "暂无数据",
  previousPage: "上一页",
  nextPage: "下一页",
  copyRows: "复制表格",
  downloadCsv: "下载 CSV",
  expandTable: "展开表格",
  closeTable: "关闭表格",
  sortCleared: "已清除排序",
  pageOf: (page, count) => `第 ${page} / ${count} 页`,
  rowCount: (count) => `${count} 行`,
  rowRange: (from, to, total) => `${from}–${to} / ${total} 行`,
  columnFallback: (index) => `第 ${index} 列`,
  columnDuplicate: (header, index) => `${header}，第 ${index} 列`,
  columnCollision: (label) => `${label}，空`,
  sortBy: (column) => `按 ${column} 排序`,
  sortedBy: (column, direction) =>
    `${column}，${direction === "asc" ? "升序" : "降序"}`,
};

const MarkdownCopyContext = createContext<MarkdownCopy>(defaultMarkdownCopy);

export function MarkdownCopyProvider({
  copy = defaultMarkdownCopy,
  children,
}: {
  copy?: MarkdownCopy;
  children: ReactNode;
}) {
  return <MarkdownCopyContext.Provider value={copy}>{children}</MarkdownCopyContext.Provider>;
}

export function useMarkdownCopy() {
  return useContext(MarkdownCopyContext);
}
