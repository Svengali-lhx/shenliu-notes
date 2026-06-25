import { useEffect, useState } from "react";
import "./RotatingText.css";

type RotatingTextProps = {
  texts: string[];
  interval?: number;
  className?: string;
};

function RotatingText({
  texts,
  interval = 2400,
  className = "",
}: RotatingTextProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (texts.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % texts.length);
    }, interval);

    return () => {
      window.clearInterval(timer);
    };
  }, [interval, texts.length]);

  return (
    <span className={`rotating-text ${className}`} aria-live="polite">
      <span className="rotating-text-sizer" aria-hidden="true">
        Inspiration
      </span>
      {texts.map((text, textIndex) => (
        <span
          key={text}
          className={`rotating-text-item ${
            textIndex === index ? "is-active" : ""
          }`}
          aria-hidden={textIndex !== index}
        >
          {text}
        </span>
      ))}
    </span>
  );
}

export default RotatingText;
