import { useState } from 'react';

// Asks before an action that cannot be undone. onConfirm may be async.
export default function ConfirmBox({ question, confirmLabel, cancelLabel, onConfirm, onClose }) {
  const [isWorking, setIsWorking] = useState(false);

  const handleConfirm = async () => {
    setIsWorking(true);
    await onConfirm();
    onClose();
  };

  return (
    <div className="rounded-md bg-surface-muted p-4">
      <p className="text-sm text-heading">{question}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" disabled={isWorking} onClick={handleConfirm} className="btn-small text-danger">
          {isWorking ? 'Please wait...' : confirmLabel}
        </button>
        <button type="button" disabled={isWorking} onClick={onClose} className="btn-small">
          {cancelLabel}
        </button>
      </div>
    </div>
  );
}
