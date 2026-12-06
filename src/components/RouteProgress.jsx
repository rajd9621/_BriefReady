import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";

/* A thin bar that runs across the top whenever the route changes. */
export default function RouteProgress() {
  const { pathname } = useLocation();
  const [on, setOn] = useState(false);

  useEffect(() => {
    setOn(true);
    const t = setTimeout(() => setOn(false), 620);
    return () => clearTimeout(t);
  }, [pathname]);

  return <div className={"route-bar" + (on ? " run" : "")} aria-hidden="true" />;
}
