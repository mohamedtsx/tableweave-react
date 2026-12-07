import { DateEditor } from "./date-editor.js";
import type { DatePresetProps } from "./date-editor.js";

export function DateRangePreset(props: DatePresetProps) {
  return <DateEditor {...props} range />;
}
