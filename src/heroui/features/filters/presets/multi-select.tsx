import { ChoiceEditor } from "./choice-editor.js";
import type { ChoicePresetProps } from "./choice-editor.js";

export function MultiSelectPreset(props: ChoicePresetProps) {
  return <ChoiceEditor {...props} multiple />;
}
