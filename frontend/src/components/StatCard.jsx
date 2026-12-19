function StatCard({ title, value, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">
        <Icon size={24} />
      </div>

      <div>
        <p>{title}</p>
        <h2>{value ?? "—"}</h2>
      </div>
    </div>
  );
}

export default StatCard;
