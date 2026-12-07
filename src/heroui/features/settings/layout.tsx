import { Checkbox, CheckboxGroup, Label } from "@heroui/react";
import { useMessages } from "@/locales/use-messages.js";

export interface TableLayout {
  singleLine: boolean;
  verticalLines: boolean;
}

const options = ["singleLine", "verticalLines"] as const;

export function Layout({ value, onChange }: { value: TableLayout; onChange: (value: TableLayout) => void }) {
  const { messages: { settings } } = useMessages();

  return (
    <CheckboxGroup aria-label={settings.layout} className="tw-settings-options"
      value={options.filter((option) => value[option])}
      onChange={(selected) => onChange({
        singleLine: selected.includes("singleLine"),
        verticalLines: selected.includes("verticalLines"),
      })}>
      {options.map((option) => (
        <Checkbox key={option} value={option} variant="secondary">
          <Checkbox.Content className="tw-settings-option">
            <Checkbox.Control><Checkbox.Indicator /></Checkbox.Control>
            <Label>{settings[option]}</Label>
          </Checkbox.Content>
        </Checkbox>
      ))}
    </CheckboxGroup>
  );
}
