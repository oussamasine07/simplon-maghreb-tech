/** Encadré des pages réservées au candidat. */
export function Placeholder({ title }: { title: string }) {
  return (
    <section className="placeholder">
      <h1>{title}</h1>
      <p>À implémenter par le candidat – voir le brief</p>
    </section>
  );
}
