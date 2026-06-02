// src/compos/other/SimpleTabsWrapper.tsx
"use client";

import React, { useMemo, useState } from "react";
import { toast } from "react-toastify";
import { ChevronLeft, ChevronRight } from "lucide-react";

import SimpleTabs from "@/compos/other/SimpleTabs";
import { Button } from "@/components/ui/button";

export type SimpleTab = {
  title?: string;
  titleNode?: React.ReactNode;
  content: React.ReactNode;
  showDot: boolean;
  variant?: "horizontal" | "vertical";
  key?: string;
  disabled?: boolean;
};

type Props = {
  tabs: SimpleTab[];
  className?: string;

  /** initial tab index */
  initialActive?: number;
  variant?: "horizontal" | "vertical";
  /** When true: user cannot go to tabs > 0 */
  locked?: boolean;
  lockMessage?: string;

  /** Footer buttons */
  onCancel?: () => void;

  /** Saving UI */
  saving?: boolean;

  /** Per-tab save enable */
  canSave?: (activeIndex: number) => boolean;

  /** Per-tab labels */
  getSaveLabel?: (activeIndex: number, lastIndex: number) => string;
  getSaveNextLabel?: (activeIndex: number, lastIndex: number) => string;

  /** Optional tooltip (eg dropdown errors) */
  getSaveTitle?: (activeIndex: number) => string;

  /** Called when user clicks Save / Save&Next / final Save */
  onSave: (activeIndex: number) => Promise<boolean>;
  contentClass?: string ;
};

export default function SimpleTabsWrapper({
  tabs,
  className,
  initialActive = 0,
  locked = false,
  variant = "horizontal",
  lockMessage = "Save Item Master first.",
  onCancel,
  saving = false,
  canSave,
  getSaveLabel,
  getSaveNextLabel,
  getSaveTitle,
  onSave,
  contentClass = "" ,
}: Props) {
  const [active, setActive] = useState<number>(initialActive);

  const last = tabs.length - 1;

  const safeActive = useMemo(() => {
    const n = tabs.length;
    if (!n) return 0;
    return Math.min(Math.max(active, 0), n - 1);
  }, [active, tabs.length]);

  const canSaveCurrent = useMemo(() => {
    const fn = canSave ?? (() => !saving);
    return !!fn(safeActive) && !saving;
  }, [canSave, safeActive, saving]);

  const saveLabel = useMemo(() => {
    const fn =
      getSaveLabel ??
      ((idx: number) =>
        idx === 0
          ? "Save"
          : idx === 1
            ? "Save"
            : idx === 2
              ? "Save"
              : "Upload");
    return fn(safeActive, last);
  }, [getSaveLabel, safeActive, last]);

  const saveNextLabel = useMemo(() => {
    const fn =
      getSaveNextLabel ??
      ((idx: number, lastIdx: number) =>
        idx === lastIdx ? "Save" : "Save & Next");
    return fn(safeActive, last);
  }, [getSaveNextLabel, safeActive, last]);

  const saveTitle = useMemo(() => {
    const fn = getSaveTitle ?? (() => "");
    return fn(safeActive);
  }, [getSaveTitle, safeActive]);

  const prev = () => setActive((i) => Math.max(0, i - 1));

  const next = () => {
    if (locked && safeActive === 0) {
      toast.info(lockMessage);
      return;
    }
    setActive((i) => Math.min(last, i + 1));
  };

  const onTabChange = (idx: number) => {
    if (tabs[idx]?.disabled) return;
    if (locked && idx > 0) {
      toast.info(lockMessage);
      return;
    }
    setActive(idx);
  };

  const doSave = async (goNext: boolean) => {
    const ok = await onSave(safeActive);
    if (ok && goNext) setActive((i) => Math.min(last, i + 1));
    return ok;
  };

  return (
    <div className="w-full h-full flex flex-col min-h-0">
      <div className="flex-1 min-h-0 overflow-hidden bg-[hsl(var(--card))]">
        <SimpleTabs
          variant={variant}
          tabs={tabs as any}
          activeIndex={safeActive}
          onTabChange={onTabChange as any}
          className={className ?? "h-full"}
          contentClass={contentClass}
        />
      </div>

      <div className="border-t p-3 bg-[hsl(var(--card))]">
        <div className="flex flex-row justify-between">
          <div className="flex gap-2">
            {onCancel ? (
              <Button
                type="button"
                variant="outline"
                className="rounded-none h-8 text-xs"
                onClick={onCancel}
              >
                Cancel
              </Button>
            ) : null}

            <Button
              type="button"
              variant="outline"
              className="rounded-none h-8 text-xs"
              disabled={safeActive === 0}
              onClick={prev}
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Prev
            </Button>

            {safeActive !== last && (
              <Button
                type="button"
                variant="outline"
                className="rounded-none h-8 text-xs"
                disabled={locked && safeActive === 0}
                onClick={next}
              >
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>

          <div className="flex gap-2 justify-end">
            {safeActive !== last ? (
              <>
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-none h-8 text-xs"
                  disabled={!canSaveCurrent}
                  onClick={() => doSave(false)}
                  title={saveTitle}
                >
                  {saving ? "Saving..." : saveLabel}
                </Button>

                <Button
                  type="button"
                  className="rounded-none h-8 text-xs"
                  disabled={!canSaveCurrent}
                  onClick={() => doSave(true)}
                  title={saveTitle}
                >
                  {saving ? "Saving..." : saveNextLabel}
                </Button>
              </>
            ) : (
              <Button
                type="button"
                className="rounded-none h-8 text-xs"
                disabled={!canSaveCurrent}
                onClick={() => doSave(false)}
                title={saveTitle}
              >
                {saving ? "Saving..." : saveLabel}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
