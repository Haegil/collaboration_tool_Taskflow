import { RefreshCw } from 'lucide-react';
import { useDashboardRouteContext } from '../DashboardRouteContext';

export function ActivitiesPage() {
  const {
    activities,
    activityError,
    formatDateTime,
    isLoadingActivities,
    loadActivities,
    selectedProject,
  } = useDashboardRouteContext();

  if (!selectedProject) {
    return null;
  }

  return (
    <section className="feature-panel activity-page">
      <div className="feature-panel-header">
        <div>
          <p className="eyebrow">Activity</p>
          <h2>{selectedProject.name} 최근 활동</h2>
        </div>
        <button
          className="secondary-button compact-button"
          disabled={isLoadingActivities}
          onClick={() => loadActivities(selectedProject.id)}
          type="button"
        >
          <RefreshCw size={14} />
          새로고침
        </button>
      </div>
      {activityError ? <p className="feature-error">{activityError}</p> : null}
      {isLoadingActivities ? <div className="empty-panel">활동을 불러오는 중입니다.</div> : null}
      {!isLoadingActivities && activities.length === 0 ? <div className="empty-panel">아직 활동 기록이 없습니다.</div> : null}
      <div className="activity-feed">
        {activities.map((activity) => (
          <article className="activity-feed-item" key={activity.id}>
            <span>{activity.type}</span>
            <strong>{activity.summary}</strong>
            <small>{activity.actorNickname} · {formatDateTime(activity.createdAt)}</small>
          </article>
        ))}
      </div>
    </section>
  );
}
