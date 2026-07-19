import "./SummaryCard.css";

const MetricCard = ({ label, value, color = "purple", icon }) => {
  return (
    <div className={`metric-card metric-card--${color}`}>
      <div className="metric-card__header">
        <span className="metric-card__label">{label}</span>
        {icon && <span className="metric-card__icon">{icon}</span>}
      </div>
      <div className="metric-card__value">{value}</div>
    </div>
  );
};

const SummaryCard = ({ metrics }) => {
  return (
    <div className="summary-card">
      {metrics.map((m, index) => (
        <MetricCard
          key={index}
          label={m.label}
          value={m.value}
          color={m.color}
          icon={m.icon}
        />
      ))}
    </div>
  );
};

export default SummaryCard;