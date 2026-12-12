import { Pencil, Trash2 } from "lucide-react";
import { adminCopy } from "@/data/admin";
import { Button } from "@/components/ui/button";

type AdminRowActionsProps = {
  confirming: boolean;
  confirmText: string;
  pending: boolean;
  onEdit: () => void;
  onAskDelete: () => void;
  onConfirmDelete: () => void;
  onCancel: () => void;
};

export function AdminRowActions({
  confirming,
  confirmText,
  pending,
  onEdit,
  onAskDelete,
  onConfirmDelete,
  onCancel,
}: AdminRowActionsProps) {
  if (confirming) {
    return (
      <div className="flex max-w-xs flex-col gap-2 rounded-xl bg-danger-50 p-3">
        <p className="text-sm text-danger">{confirmText}</p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="destructive"
            className="h-11 px-3"
            disabled={pending}
            onClick={onConfirmDelete}
          >
            <Trash2 aria-hidden="true" />
            {adminCopy.confirmDelete}
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-11 bg-card px-3"
            disabled={pending}
            onClick={onCancel}
          >
            {adminCopy.cancel}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" className="h-11 bg-card px-3" onClick={onEdit}>
        <Pencil aria-hidden="true" />
        {adminCopy.edit}
      </Button>
      <Button type="button" variant="destructive" className="h-11 px-3" onClick={onAskDelete}>
        <Trash2 aria-hidden="true" />
        {adminCopy.delete}
      </Button>
    </div>
  );
}
