import KECLogo from "../../assets/KEC-Logo-Retangle.png";

const SideBarHeader = ({ collapsed, setCollapsed }) => {
  return (
    <div className="sidebar-header">

      {!collapsed && (
        <div className="logo-section">

          <img
            src={KECLogo}
            alt="Khushi Event Creations"
            className="sidebar-logo"
          />

        </div>
      )}

      <button
        className="collapse-btn"
        onClick={() => setCollapsed(!collapsed)}
        aria-label={collapsed ? "Expand navigation" : "Collapse navigation"}
        aria-expanded={!collapsed}
      >
        ☰
      </button>

    </div>
  );
};

export default SideBarHeader;
