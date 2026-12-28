import { CloseButton, Popover } from "@heroui/react";
import type { ComponentProps, ReactNode, Ref } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { Button } from "@/ui/button.js";
import { Icon } from "../icons/icon.js";

interface ValueEditorPopoverProps {
  title: string;
  headingExtra?: ReactNode;
  trigger: ReactNode;
  children: ReactNode;
  placement?: ComponentProps<typeof Popover.Content>["placement"];
  isOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  back?: { label: string; onPress: () => void; ref?: Ref<HTMLButtonElement> };
  apply?: { onPress: () => void; isDisabled?: boolean };
  footer?: ReactNode;
}

export function ValueEditorPopover({
  title, headingExtra, trigger, children, placement = "bottom end", isOpen, onOpenChange, back, apply, footer,
}: ValueEditorPopoverProps) {
  const { messages: { common } } = useMessages();
  return (
    <Popover isOpen={isOpen} onOpenChange={onOpenChange}>
      {trigger}
      <Popover.Content placement={placement} className="tw-value-editor">
        <Popover.Dialog className="tw-value-editor-dialog">
          <header className="tw-value-editor-header">
            {back && (
              <Button aria-label={back.label} ref={back.ref} size="sm" isIconOnly variant="ghost" onPress={back.onPress}>
                <Icon name="chevron-start" />
              </Button>
            )}
            <div className="tw-value-editor-heading">
              <Popover.Heading className="tw-value-editor-title"><bdi>{title}</bdi></Popover.Heading>
              {headingExtra}
            </div>
            <CloseButton aria-label={common.close(title)} slot="close">
              <Icon name="close" />
            </CloseButton>
          </header>
          <div className="tw-value-editor-body">{children}</div>
          {(apply || footer) && (
            <footer className="tw-value-editor-footer">
              {apply ? <Button size="sm" fullWidth onPress={apply.onPress} isDisabled={apply.isDisabled}>{common.apply}</Button> : footer}
            </footer>
          )}
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
