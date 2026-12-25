import { Button, Sheet, Spinner } from "@heroui/react";
import { useLayoutEffect, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { Icon } from "@/ui/icons/icon.js";

export type SheetTrigger = ComponentProps<typeof Sheet.Trigger>["children"];
export type SheetState = { isOpen: boolean; onOpenChange: (open: boolean) => void };

export function useEditorSheet(enabled: boolean): SheetState | undefined {
  const [narrow, setNarrow] = useState(false);
  const [isOpen, setOpen] = useState(false);
  useLayoutEffect(() => {
    if (!enabled) {
      setOpen(false);
      return;
    }
    const media = window.matchMedia("(max-width: 40rem)");
    const update = () => {
      setNarrow(media.matches);
      setOpen(false);
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [enabled]);
  return enabled && narrow ? { isOpen, onOpenChange: setOpen } : undefined;
}

export function EditorSheet({ trigger, children, isOpen, onOpenChange, nested }: SheetState & {
  trigger: SheetTrigger;
  children: ReactNode;
  nested?: boolean;
}) {
  const Root = nested ? Sheet.NestedRoot : Sheet;
  return (
    <Root isOpen={isOpen} onOpenChange={onOpenChange}>
      <Sheet.Trigger>{trigger}</Sheet.Trigger>
      <Sheet.Backdrop>
        <Sheet.Content>
          <Sheet.Dialog className="tw-editor-sheet">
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
      <Sheet.Header className="tw-editor-sheet-header">
        {back && <Button aria-label={back.label} size="sm" isIconOnly variant="ghost" onPress={back.onPress}>
          <Icon name="chevron-start" />
        </Button>}
        <Sheet.Heading className="tw-value-editor-title"><bdi>{title}</bdi></Sheet.Heading>
        <Sheet.CloseTrigger aria-label={common.close(title)} className="tw-editor-sheet-close" />
      </Sheet.Header>
      <Sheet.Body>{children}</Sheet.Body>
      {(apply || footer) && <Sheet.Footer>
        {apply ? <Button fullWidth onPress={apply.onPress} isDisabled={apply.isDisabled}>{common.apply}</Button> : footer}
      </Sheet.Footer>}
    </>
  );
}

export function SheetAction({ children, pending, disabled }: { children: string; pending: boolean; disabled?: boolean }) {
  return (
    <Sheet.Close>
      <Button fullWidth isDisabled={pending || disabled} isPending={pending}>
        {pending && <Spinner aria-hidden="true" size="sm" color="current" />}
        {children}
      </Button>
    </Sheet.Close>
  );
}
