import { useState } from "react";

export default function ImageWithFallback({ src, fallback, alt, ...props }) {
  const [currentSrc, setCurrentSrc] = useState(src);

  const handleError = () => {
    if (fallback && currentSrc !== fallback) {
      setCurrentSrc(fallback);
    }
  };

  return <img src={currentSrc} alt={alt} onError={handleError} {...props} />;
}
