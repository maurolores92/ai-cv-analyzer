type LocateButtonProps = { onClick: () => void };

export function LocateButton({ onClick }: LocateButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-sm font-semibold text-action underline decoration-1 underline-offset-4 hover:decoration-2"
    >
      Ver en el CV
    </button>
  );
}
