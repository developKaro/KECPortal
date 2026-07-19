// components/Title.js
const Title = ({ children, subtitle }) => {
  return (
    <div style={{ marginBottom: "20px" }}>
      <h1 style={{ fontSize: "28px", fontWeight: "700", margin: 0 }}>
        {children}
      </h1>
      {subtitle && (
        <p style={{ color: "#64748b", marginTop: "4px" }}>{subtitle}</p>
      )}
    </div>
  );
}

export default Title;