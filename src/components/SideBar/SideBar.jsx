import { useState } from "react";
import "./SideBar.css";

import SideBarHeader from "./SideBarHeader";
import SideBarMenu from "./SideBarMenu";
import SideBarFooter from "./SideBarFooter";

const SideBar = () => {
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <SideBarHeader
        collapsed={collapsed}
        setCollapsed={setCollapsed}
      />

      <SideBarMenu collapsed={collapsed} />
      <SideBarFooter collapsed={collapsed} />
    </aside>
  );
};

export default SideBar;