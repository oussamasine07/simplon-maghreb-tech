import { useQuery } from '@tanstack/react-query';
import { competenceKeys, fetchCompetences } from '../api/competences';
import { ErrorAlert } from '../components/ErrorAlert';
import { Loader } from '../components/Loader';
import { COMPETENCE_TYPE_LABELS } from '../lib/labels';
import type { CompetenceType } from '../types';

const TYPES: CompetenceType[] = ['technique', 'transversale'];

export function CompetencesPage() {
  const competencesQuery = useQuery({ queryKey: competenceKeys.all, queryFn: fetchCompetences });

  if (competencesQuery.isPending) return <Loader />;
  if (competencesQuery.isError) return <ErrorAlert error={competencesQuery.error} />;

  return (
    <section>
      <h1>Référentiel de compétences</h1>

      {TYPES.map((type) => (
        <div key={type} className="card">
          <h2>{COMPETENCE_TYPE_LABELS[type]}</h2>
          <table className="table">
            <thead>
              <tr>
                <th className="col-code">Code</th>
                <th>Libellé</th>
              </tr>
            </thead>
            <tbody>
              {competencesQuery.data
                .filter((competence) => competence.type === type)
                .map((competence) => (
                  <tr key={competence.id}>
                    <td>
                      <span className="badge badge-neutral">{competence.code}</span>
                    </td>
                    <td>{competence.libelle}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}
