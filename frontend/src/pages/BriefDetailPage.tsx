import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router';
import { briefKeys, deleteBrief, fetchBrief, validateBrief } from '../api/briefs';
import { competenceKeys, fetchCompetences } from '../api/competences';
import { useAuth } from '../auth/AuthContext';
import { BriefOriginBadge, BriefStatusBadge } from '../components/Badges';
import { ErrorAlert } from '../components/ErrorAlert';
import { Loader } from '../components/Loader';
import { BRIEF_MODE_LABELS, formatDate } from '../lib/labels';

function ItemList({ items }: { items: string[] }) {
  if (items.length === 0) return <p className="muted">—</p>;
  return (
    <ul>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export function BriefDetailPage() {
  const { id = '' } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const briefQuery = useQuery({ queryKey: briefKeys.detail(id), queryFn: () => fetchBrief(id) });
  const competencesQuery = useQuery({ queryKey: competenceKeys.all, queryFn: fetchCompetences });

  const validateMutation = useMutation({
    mutationFn: () => validateBrief(id),
    onSuccess: (brief) => {
      queryClient.setQueryData(briefKeys.detail(id), brief);
      return queryClient.invalidateQueries({ queryKey: briefKeys.all });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteBrief(id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: briefKeys.all });
      navigate('/briefs');
    },
  });

  if (briefQuery.isPending) return <Loader />;
  if (briefQuery.isError) return <ErrorAlert error={briefQuery.error} />;

  const brief = briefQuery.data;
  const isOwner = user?.id === brief.createdBy.id;
  const libelles = new Map(competencesQuery.data?.map((competence) => [competence.code, competence.libelle]));

  function handleDelete() {
    if (window.confirm(`Supprimer définitivement le brief « ${brief.title} » ?`)) deleteMutation.mutate();
  }

  return (
    <article>
      <Link to="/briefs" className="back-link">
        ← Retour aux briefs
      </Link>

      <div className="page-header">
        <h1>{brief.title}</h1>
        <div className="actions">
          {brief.status === 'draft' && (
            <button
              type="button"
              className="button"
              disabled={validateMutation.isPending}
              onClick={() => validateMutation.mutate()}
            >
              Valider
            </button>
          )}
          {isOwner && (
            <button
              type="button"
              className="button button-danger"
              disabled={deleteMutation.isPending}
              onClick={handleDelete}
            >
              Supprimer
            </button>
          )}
        </div>
      </div>

      <ErrorAlert error={validateMutation.error ?? deleteMutation.error} />

      <div className="badges">
        <BriefStatusBadge status={brief.status} />
        <BriefOriginBadge origin={brief.origin} />
        <span className="muted">
          par {brief.createdBy.name}, le {formatDate(brief.createdAt)}
        </span>
      </div>

      <div className="card brief-section">
        <h2>Contexte du projet</h2>
        <p className="prose">{brief.context}</p>
      </div>

      <div className="card brief-section">
        <h2>User stories</h2>
        <ItemList items={brief.userStories} />
      </div>

      <div className="card brief-section">
        <h2>Modalités pédagogiques</h2>
        <p>
          {BRIEF_MODE_LABELS[brief.modalites.mode]} – {brief.modalites.dureeJours} jour(s)
        </p>
      </div>

      <div className="card brief-section">
        <h2>Livrables attendus</h2>
        <ItemList items={brief.livrables} />
      </div>

      <div className="card brief-section">
        <h2>Critères de performance</h2>
        <ItemList items={brief.criteresPerformance} />
      </div>

      <div className="card brief-section">
        <h2>Modalités d'évaluation</h2>
        <p className="prose">{brief.modalitesEvaluation}</p>
      </div>

      <div className="card brief-section">
        <h2>Compétences visées</h2>
        {brief.competences.length === 0 ? (
          <p className="muted">—</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th className="col-code">Code</th>
                <th>Libellé</th>
                <th className="col-code">Niveau</th>
              </tr>
            </thead>
            <tbody>
              {brief.competences.map((competence) => (
                <tr key={competence.code}>
                  <td>
                    <span className="badge badge-neutral">{competence.code}</span>
                  </td>
                  <td>{libelles.get(competence.code) ?? '—'}</td>
                  <td>{competence.niveau}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </article>
  );
}
