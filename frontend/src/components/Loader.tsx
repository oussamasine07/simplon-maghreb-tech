export function Loader({ label = 'Chargement…' }: { label?: string }) {
  return (
    <p className="loader" role="status">
      {label}
    </p>
  );
}
