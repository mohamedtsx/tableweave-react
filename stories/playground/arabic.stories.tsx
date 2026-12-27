import { I18nProvider } from "@heroui/react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useArgs } from "storybook/preview-api";
import { formatDate, useTableweave } from "tableweave";
import type { TableweaveColumn, TableweavePreset } from "tableweave";
import { DataTable } from "tableweave/heroui";
import type { TableRecovery } from "tableweave/heroui";
import { useDocumentLocale } from "./use-document-locale.js";

const rows = [
  { id: "1", name: "مراجعة التصميم", owner: "سلمى حسن", start: "2026-11-01", due: "2026-11-02" },
  { id: "2", name: "تحديث الدليل", owner: "عمر علي", start: "2026-11-02", due: "2026-11-04" },
  { id: "3", name: "اختبار البحث", owner: "سلمى حسن", start: "2026-11-03", due: "2026-11-05" },
  { id: "4", name: "ترجمة النماذج", owner: "ليلى منصور", start: "2026-11-03", due: "2026-11-07" },
  { id: "5", name: "نشر التحديث", owner: "عمر علي", start: "2026-11-08", due: "2026-11-09" },
];
type Task = (typeof rows)[number];
const day = (value: string) => formatDate(value, "ar-EG-u-nu-latn");
const columns: TableweaveColumn<Task>[] = [
  { id: "name", header: "المهمة", accessor: (row) => row.name },
  { id: "owner", header: "المسؤول", accessor: (row) => row.owner },
  { id: "start", header: "البداية", accessor: (row) => row.start, sortable: true, cell: (row) => day(row.start) },
  { id: "due", header: "التسليم", accessor: (row) => row.due, sortable: true, cell: (row) => day(row.due) },
];
const presets: TableweavePreset<Task>[] = [
  { id: "search", kind: "search", label: "بحث في المهام", fields: ["name", "owner"] },
  { id: "start", kind: "date", label: "تاريخ البدء", field: "start",
    shortcuts: [{ id: "nov3", label: "3 نوفمبر", value: "2026-11-03" }] },
  { id: "due", kind: "date-range", label: "فترة التسليم", field: "due",
    shortcuts: [{ id: "nov2-5", label: "من 2 إلى 5 نوفمبر", value: ["2026-11-02", "2026-11-05"] }] },
];

function TaskTable({ recovery }: { recovery?: TableRecovery }) {
  const table = useTableweave({ rows, columns, presets });
  useDocumentLocale("ar-EG");

  return <I18nProvider locale="ar-EG">
    <main className="lab" lang="ar-EG" dir="rtl">
      <DataTable table={table} label="مهام الفريق" recovery={recovery} gallery={{
        renderCard: ({ row }) => <article className="lab-work-card">
          <div className="lab-work-content">
            <h3>{row.name}</h3>
            <p>المسؤول: {row.owner}</p>
            <p>البداية: <bdi>{day(row.start)}</bdi></p>
            <p>التسليم: <bdi>{day(row.due)}</bdi></p>
          </div>
        </article>,
      }} />
    </main>
  </I18nProvider>;
}

type Args = { recovery: "ready" | "error" | "refresh-error" };
const meta = {
  title: "Playground/Arabic",
  args: { recovery: "ready" },
  argTypes: {
    recovery: {
      name: "حالة النتائج", options: ["ready", "error", "refresh-error"],
      control: { type: "select", labels: { ready: "جاهزة", error: "تعذّر التحميل", "refresh-error": "تعذّر التحديث" } },
    },
  },
  render: function ArabicStory({ recovery }) {
    const [, updateArgs] = useArgs<Args>();
    const label = recovery === "error" ? "إعادة المحاولة" : "إعادة محاولة التحديث";
    return <TaskTable recovery={recovery === "ready" ? undefined : {
      kind: recovery, action: { label, onPress: () => updateArgs({ recovery: "ready" }) },
    }} />;
  },
} satisfies Meta<Args>;

export default meta;
export const Tasks: StoryObj<typeof meta> = { name: "مهام الفريق" };
