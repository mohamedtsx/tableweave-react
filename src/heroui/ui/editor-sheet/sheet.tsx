import { Sheet, Spinner } from "@heroui/react";
import { useLayoutEffect, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { useMessages } from "@/locales/use-messages.js";
import { Button } from "@/ui/button.js";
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

function trackFrameKeyboard(dialog: HTMLElement | null) {
  // HeroUI handles the local keyboard. A same-origin iframe can't see its
  // parent's keyboard through its own visualViewport.
  const frame = window.frameElement;
  const host = frame?.ownerDocument.defaultView;
  const viewport = host?.visualViewport;
  if (!dialog || !frame || !host || !viewport) return;

  const update = () => {
    const top = viewport.offsetTop - frame.getBoundingClientRect().top - frame.clientTop;
    const bottom = Math.min(window.innerHeight, top + viewport.height);
    const height = bottom - Math.max(0, top);
    // Zoom also reduces visualViewport.height, without covering the frame.
    const covered = viewport.height * viewport.scale < host.innerHeight - 1 && bottom < window.innerHeight && height > 0;
    dialog.toggleAttribute("data-frame-covered", covered);
    if (!covered) return;
    dialog.style.setProperty("--tw-sheet-inset", `${window.innerHeight - bottom}px`);
    dialog.style.setProperty("--tw-sheet-height", `${height}px`);
  };
  const controller = new AbortController();
  const { signal } = controller;
  viewport.addEventListener("resize", update, { signal });
  viewport.addEventListener("scroll", update, { signal });
  window.addEventListener("resize", update, { signal });
  host.addEventListener("scroll", update, { capture: true, signal });
  update();
  return () => controller.abort();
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
        <Sheet.Content className="tw-editor-sheet-content">
          <Sheet.Dialog ref={trackFrameKeyboard} className="tw-editor-sheet">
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
