"use client";

import { useEffect, useState, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import "./RouteLoader.css";

export default function RouteLoader() {
  const [isLoading, setIsLoading] = useState(false);
  const [shouldRender, setShouldRender] = useState(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const search = searchParams?.toString() ?? "";
  const prevPathname = useRef(pathname);
  const prevSearchParams = useRef(search);
  const timersRef = useRef({ raf: null, hide: null, remove: null });

  const clearTimers = () => {
    if (timersRef.current.raf) cancelAnimationFrame(timersRef.current.raf);
    if (timersRef.current.hide) clearTimeout(timersRef.current.hide);
    if (timersRef.current.remove) clearTimeout(timersRef.current.remove);
    timersRef.current = { raf: null, hide: null, remove: null };
  };

  useEffect(() => {
    const pathChanged = prevPathname.current !== pathname;
    const searchChanged = prevSearchParams.current !== search;

    // only show loader if route actually changed
    if (pathChanged || searchChanged) {
      clearTimers();

      // show loader
      timersRef.current.raf = requestAnimationFrame(() => {
        setShouldRender(true);
        setIsLoading(true);
      });

      // always hide loader after timeout, no matter what
      timersRef.current.hide = setTimeout(() => {
        setIsLoading(false);
      }, 600);

      // always remove from DOM, no matter what
      timersRef.current.remove = setTimeout(() => {
        setShouldRender(false);
      }, 800);

      prevPathname.current = pathname;
      prevSearchParams.current = search;
    }
  }, [pathname, search]);

  // force cleanup on unmount (when user logs out)
  useEffect(() => {
    return () => {
      clearTimers();
    };
  }, []);

  if (!shouldRender) return null;

  return (
    <div className={`route-loader-overlay ${!isLoading ? "fade-out" : ""}`}>
      <div className="route-loader-content">
        {/* Ripple Wave Animation */}
        <div className="ripple-container">
          <svg className="ripple-svg" viewBox="0 0 200 200">
            <circle
              className="ripple-circle ripple-1"
              cx="100"
              cy="100"
              r="20"
            />
            <circle
              className="ripple-circle ripple-2"
              cx="100"
              cy="100"
              r="20"
            />
            <circle
              className="ripple-circle ripple-3"
              cx="100"
              cy="100"
              r="20"
            />
            <circle className="ripple-core" cx="100" cy="100" r="12" />
          </svg>
        </div>

        {/* Loading Text */}
        <p className="route-loader-text">Getting things ready...</p>
      </div>
    </div>
  );
}
