import { useEffect, useState } from "react";
import "./SideBar.css";

import SideBarHeader from "./SideBarHeader";
import SideBarMenu from "./SideBarMenu";
import SideBarFooter from "./SideBarFooter";

const MOBILE_SIDEBAR_QUERY = "(max-width: 599px)";

const SideBar = () => {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_SIDEBAR_QUERY).matches);
  const [collapsed, setCollapsed] = useState(() => window.matchMedia(MOBILE_SIDEBAR_QUERY).matches);

  useEffect(() => {
    const media = window.matchMedia(MOBILE_SIDEBAR_QUERY);
    const handleChange = (event) => {
      setIsMobile(event.matches);
      if (event.matches) setCollapsed(true);
    };

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${isMobile ? "mobile" : ""}`}>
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
