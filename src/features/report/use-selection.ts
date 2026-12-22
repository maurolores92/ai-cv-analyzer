import { useEffect, useState } from 'react';

export type View = 'report' | 'resume';

type Selection = { id: string; view: View };

export const getElementId = (view: View, id: string) => `${view}-${id}`;

/**
 * Links each finding of the report with its mark on the CV: selecting one side
 * reveals the other. Small screens show a single view; large ones show both.
 */
export function useSelection() {
  const [view, setView] = useState<View>('report');
  const [selection, setSelection] = useState<Selection | null>(null);

  useEffect(() => {
    if (!selection) return;
    document
      .getElementById(getElementId(selection.view, selection.id))
      ?.scrollIntoView({ block: 'nearest' });
  }, [selection]);

  function reveal(targetView: View, id: string) {
    setView(targetView);
    setSelection({ id, view: targetView });
  }

  function openView(nextView: View) {
    if (selection) reveal(nextView, selection.id);
    else setView(nextView);
  }

  return { view, selectedId: selection?.id ?? null, reveal, openView };
}
