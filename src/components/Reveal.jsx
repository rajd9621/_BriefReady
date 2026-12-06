import React, { useEffect, useRef, useState } from "react";

/* Fades a block in when it reaches the viewport, once. */
export default function Reveal({ children, delay = 0, as = "div", className = "" }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setSeen(true); return; }
    if (!("IntersectionObserver" in window)) { setSeen(true); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { setSeen(true); io.disconnect(); }
      });
    }, { threshold: 0.14, rootMargin: "0px 0px -40px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const Tag = as;
  return (
    <Tag ref={ref} className={"reveal" + (seen ? " in" : "") + (className ? " " + className : "")}
         style={{ transitionDelay: delay + "ms" }}>
      {children}
    </Tag>
  );
}
