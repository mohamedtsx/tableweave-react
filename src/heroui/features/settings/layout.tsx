import { Label, Radio, RadioGroup, Switch } from "@heroui/react";
import { useMessages } from "@/locales/use-messages.js";
import { Icon } from "@/ui/icons/icon.js";
import type { LayoutChoice } from "../gallery/layout.js";

export interface TableLayout {
  singleLine: boolean;
  verticalLines: boolean;
}

const options = ["singleLine", "verticalLines"] as const;

export function Layout({ choice, value, onChange }: {
  choice?: LayoutChoice;
  value: TableLayout;
  onChange: (value: TableLayout) => void;
}) {
  const { messages: { settings } } = useMessages();
  return <>
    {choice && (
      <RadioGroup aria-label={settings.layout} orientation="horizontal" variant="secondary" className="tw-layout-choices"
        value={choice.value} onChange={(next) => {
          if (next === "table" || next === "gallery") choice.choose(next);
        }}>
        {(["table", "gallery"] as const).map((name) => (
          // Pressing the active responsive default is an explicit choice too.
          <Radio key={name} value={name} onPress={name === choice.value ? () => choice.choose(name) : undefined}>
            <Radio.Content className="tw-editor-radio-row tw-layout-card">
              <Icon name={name} className="tw-layout-icon" />
              <Label>{settings[name]}</Label>
            </Radio.Content>
          </Radio>
        ))}
      </RadioGroup>
    )}
    {choice?.value !== "gallery" && (
      <div className="tw-layout-switches">
        {options.map((option) => (
          <Switch key={option} size="sm" isSelected={value[option]}
            onChange={(enabled) => onChange({ ...value, [option]: enabled })}>
            <Switch.Content className="tw-settings-option">
              <Label>{settings[option]}</Label>
              <Switch.Control><Switch.Thumb /></Switch.Control>
            </Switch.Content>
          </Switch>
        ))}
      </div>
    )}
  </>;
}
