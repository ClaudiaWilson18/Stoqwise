import "../styles/dashboard.css";

export default function Dashboard() {
  return (
      <div className="dashboard">
        <h1>Dashboard</h1>

        <section className="dashboard-lowstock" id="lowstock-area">
          <p className="dashboard-placeholder">Low-stock area (Alfred)</p>
        </section>

        <section className="dashboard-cards" id="summary-cards-area">
          <p className="dashboard-placeholder">Summary cards area (Newton)</p>
        </section>

        <section className="dashboard-charts" id="charts-area">
          <p className="dashboard-placeholder">Chart area (Newton)</p>
        </section>
      </div>
  )
}