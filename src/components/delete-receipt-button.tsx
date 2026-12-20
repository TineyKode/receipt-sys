"use client";

export function DeleteReceiptButton({
  action,
}: {
  action: () => Promise<void>;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm("Delete this receipt and its photo?")) {
          event.preventDefault();
        }
      }}
    >
      <button type="submit" className="btn-secondary">
        Delete
      </button>
    </form>
  );
}
