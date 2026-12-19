/** Skeleton shown while a dashboard page loads on the server. */
export default function DashboardLoading() {
  const rows = (n: number) =>
    Array.from({ length: n }, (_, i) => (
      <div key={i} className="kd-sk-row">
        <span className="kd-sk" style={{ height: 40 }} />
        <span>
          <span className="kd-sk" style={{ width: "60%", height: 14 }} />
          <span className="kd-sk" style={{ width: "35%", height: 12, marginTop: 8 }} />
        </span>
        <span className="kd-sk" style={{ height: 14 }} />
      </div>
    ))

  return (
    <div className="kd-page" aria-busy="true">
      <p className="sr-only" role="status">
        Memuat halaman…
      </p>
      <div aria-hidden="true">
        <span className="kd-sk kd-sk-h" />
        <span className="kd-sk kd-sk-p" />
      </div>
      <div className="kd-panel kd-kpis" aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="kd-kpi">
            <span className="kd-sk kd-sk-s" />
            <span className="kd-sk kd-sk-v" />
            <span className="kd-sk kd-sk-s" />
          </div>
        ))}
      </div>
      <div className="kd-two" aria-hidden="true">
        <div className="kd-panel">{rows(4)}</div>
        <div className="kd-panel">{rows(3)}</div>
      </div>
    </div>
  )
}
