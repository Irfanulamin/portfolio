/** Two words in one spot: the label, and what it says right after copying. */
export function CopyLabel({ label, done }: { label: string; done: string }) {
  return (
    <span className="sw">
      <span>{label}</span>
      <span>{done}</span>
    </span>
  );
}
