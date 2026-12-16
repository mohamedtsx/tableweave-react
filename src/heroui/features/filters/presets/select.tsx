import { ChoiceEditor } from "./choice-editor.js";
import type { ChoicePresetProps } from "./choice-editor.js";

export function SelectPreset(props: ChoicePresetProps & { neutralLabel?: string }) {
  return <ChoiceEditor {...props} />;
}
