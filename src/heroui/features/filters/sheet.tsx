import { Button, Sheet } from "@heroui/react";
import type { ComponentProps, ReactNode } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { Icon } from "@/ui/icons/icon.js";

export type FilterTrigger = ComponentProps<typeof Sheet.Trigger>["children"];

export function FilterSheet({ trigger, children, isOpen, onOpenChange, nested }: {
  trigger: FilterTrigger;
  children: ReactNode;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  nested?: boolean;
}) {
  const Root = nested ? Sheet.NestedRoot : Sheet;
  return (
    <Root isOpen={isOpen} onOpenChange={onOpenChange}>
      <Sheet.Trigger>{trigger}</Sheet.Trigger>
      <Sheet.Backdrop>
        <Sheet.Content>
          <Sheet.Dialog className="tw-filter-sheet">
            <Sheet.Handle />
            {children}
          </Sheet.Dialog>
        </Sheet.Content>
      </Sheet.Backdrop>
    </Root>
  );
}

export function SheetPanel({ title, children, footer, back, apply }: {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  back?: { label: string; onPress: () => void };
  apply?: { onPress: () => void; isDisabled?: boolean };
}) {
  const { messages: { common } } = useMessages();
  return (
    <>
      <Sheet.Header className="tw-filter-sheet-header">
        {back && <Button aria-label={back.label} size="sm" isIconOnly variant="ghost" onPress={back.onPress}>
          <Icon name="chevron-start" />
        </Button>}
        <Sheet.Heading className="tw-value-editor-title"><bdi>{title}</bdi></Sheet.Heading>
        <Sheet.CloseTrigger aria-label={common.close(title)} className="tw-filter-sheet-close" />
      </Sheet.Header>
      <Sheet.Body>{children}</Sheet.Body>
      {(apply || footer) && <Sheet.Footer>
        {apply ? <Button fullWidth onPress={apply.onPress} isDisabled={apply.isDisabled}>{common.apply}</Button> : footer}
      </Sheet.Footer>}
    </>
  );
}
