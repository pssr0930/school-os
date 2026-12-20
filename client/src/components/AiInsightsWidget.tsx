import { useState } from 'react';
import { ChevronDown, RefreshCw, Sparkles } from 'lucide-react';
import api from '../services/api';

export interface AiInsightItem {
  observation: string;
  severity?: 'low' | 'medium' | 'high';
  recommendation: string;
}

export interface AiInsightsData {
  summary: string;
  attendanceInsights?: AiInsightItem[];
  feeInsights?: AiInsightItem[];
  actions?: string[];
}

export function AiInsightsWidget() {
  const [report, setReport] = useState<AiInsightsData>();
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  async function refresh() {
    if (loading) return;
    setLoading(true);
    setFailed(false);
    try {
      const { data } = await api.get('/ai/insights');
      if (!data.success || !data.data) throw new Error();
      setReport(data.data);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <details className="day-insights day-panel" onToggle={e => {
      if (e.currentTarget.open && !report) refresh();
    }}>
      <summary><Sparkles size={17} />AI insights<ChevronDown size={16} /></summary>
      <div aria-live="polite">
        <button onClick={refresh} disabled={loading} className="record-link">
          <RefreshCw size={14} />{loading ? 'Analysing…' : 'Refresh'}
        </button>
        {failed && <p role="alert">Couldn’t load insights. Try refreshing.</p>}
        {report && <>
          <p>{report.summary}</p>
          {[
            { title: 'Attendance', items: report.attendanceInsights },
            { title: 'Fees', items: report.feeInsights },
          ].map(({ title, items }) => items?.length ? (
            <section key={title}>
              <h3>{title}</h3>
              {items.map((item, index) => (
                <p key={index}>
                  {item.severity && <strong className="capitalize">{item.severity} priority · </strong>}
                  {item.observation} {item.recommendation}
                </p>
              ))}
            </section>
          ) : null)}
          {!!report.actions?.length && <section>
            <h3>Suggested actions</h3>
            <ul>{report.actions.map((action, i) => <li key={i}>{action}</li>)}</ul>
          </section>}
        </>}
      </div>
    </details>
  );
}
