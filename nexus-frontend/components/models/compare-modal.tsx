import { Modal } from "@/components/ui/modal";

export function CompareModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title="Compare models" description="Mock comparison sheet">
      <div className="text-sm text-[var(--muted)]">
        This scaffold keeps the compare surface ready for the full side-by-side table later.
      </div>
    </Modal>
  );
}
