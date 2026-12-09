import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const ScrollToTop = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      let attempts = 0;
      let timeoutId;
      const scrollToHash = () => {
        const target = document.getElementById(decodeURIComponent(hash.slice(1)));
        if (target) {
          target.scrollIntoView({
            behavior: "instant",
            block: "start",
          });
        } else if (attempts < 20) {
          attempts += 1;
          timeoutId = window.setTimeout(scrollToHash, 50);
        }
      };

      scrollToHash();
      return () => window.clearTimeout(timeoutId);
    }

    // Window scroll
    window.scrollTo(0, 0);

    // All scrollable containers
    document.querySelectorAll("*").forEach((element) => {
      if (element.scrollTop > 0) {
        element.scrollTo({
          top: 0,
          left: 0,
          behavior: "instant",
        });
      }
    });
  }, [hash, pathname]);

  return null;
};

export default ScrollToTop;
