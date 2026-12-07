import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { useTableweave } from "tableweave";
import { columns, work } from "./project-work.js";

function HeadlessProjectWork() {
  const table = useTableweave({ rows: work, columns });
  const status = table.getColumn("status");

  return (
    <main>
      <h1>Project Work · Headless</h1>
      <table aria-label="Project Work">
        <thead>
          <tr>{columns.filter(({ id }) => table.getColumn(id)?.getIsVisible()).map(({ id, header }) => (
            <th key={id} scope="col">{header}</th>
          ))}</tr>
        </thead>
        <tbody>
          {table.getRowModel().rows.map((row) => (
            <tr key={row.id}>{row.getVisibleCells().map((cell) => <td key={cell.id}>{String(cell.getValue() ?? "")}</td>)}</tr>
          ))}
        </tbody>
      </table>
      <button type="button" onClick={() => status?.toggleVisibility()}>{status?.getIsVisible() ? "Hide status" : "Show status"}</button>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><HeadlessProjectWork /></StrictMode>);
