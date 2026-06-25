import {
  type CSSProperties,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type TextPressureProps = {
  text?: string;
  fontFamily?: string;
  fontUrl?: string;
  width?: boolean;
  weight?: boolean;
  italic?: boolean;
  alpha?: boolean;
  flex?: boolean;
  stroke?: boolean;
  scale?: boolean;
  textColor?: string;
  strokeColor?: string;
  className?: string;
  minFontSize?: number;
  maxFontSize?: number;
  textTransform?: CSSProperties["textTransform"];
  textAlign?: CSSProperties["textAlign"];
};

type Point = {
  x: number;
  y: number;
};

const distanceBetween = (a: Point, b: Point) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;

  return Math.sqrt(dx * dx + dy * dy);
};

const getAttr = (
  distance: number,
  maxDistance: number,
  minValue: number,
  maxValue: number,
) => {
  const strength = Math.max(0, Math.min(1, 1 - distance / maxDistance));

  return minValue + (maxValue - minValue) * strength;
};

function debounce(callback: () => void, delay: number) {
  let timeoutId: ReturnType<typeof setTimeout>;

  return () => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(callback, delay);
  };
}

function TextPressure({
  text = "AI NOTES",
  fontFamily = "Roboto Flex",
  fontUrl = "https://fonts.googleapis.com/css2?family=Roboto+Flex:opsz,wdth,wght@8..144,25..151,100..1000&display=swap",
  width = true,
  weight = true,
  italic = false,
  alpha = false,
  flex = true,
  stroke = false,
  scale = false,
  textColor = "#111111",
  strokeColor = "#111111",
  className = "",
  minFontSize = 48,
  maxFontSize = 144,
  textTransform = "uppercase",
  textAlign = "left",
}: TextPressureProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const titleRef = useRef<HTMLHeadingElement | null>(null);
  const spansRef = useRef<(HTMLSpanElement | null)[]>([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const cursorRef = useRef({ x: 0, y: 0 });
  const chars = useMemo(() => Array.from(text), [text]);

  const [fontSize, setFontSize] = useState(minFontSize);
  const [scaleY, setScaleY] = useState(1);
  const [lineHeight, setLineHeight] = useState(1);

  useEffect(() => {
    const handlePointerMove = (event: PointerEvent) => {
      cursorRef.current.x = event.clientX;
      cursorRef.current.y = event.clientY;
    };

    window.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });

    if (containerRef.current) {
      const { left, top, width: rectWidth, height } =
        containerRef.current.getBoundingClientRect();
      mouseRef.current.x = left + rectWidth / 2;
      mouseRef.current.y = top + height / 2;
      cursorRef.current.x = mouseRef.current.x;
      cursorRef.current.y = mouseRef.current.y;
    }

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
    };
  }, []);

  const setSize = useCallback(() => {
    if (!containerRef.current || !titleRef.current) {
      return;
    }

    const { width: containerWidth, height: containerHeight } =
      containerRef.current.getBoundingClientRect();
    const newFontSize = Math.min(
      maxFontSize,
      Math.max(
        minFontSize,
        containerWidth / Math.max(chars.length / 1.72, 1),
      ),
    );

    setFontSize(newFontSize);
    setScaleY(1);
    setLineHeight(0.86);

    requestAnimationFrame(() => {
      if (!titleRef.current) {
        return;
      }

      const textRect = titleRef.current.getBoundingClientRect();

      if (scale && textRect.height > 0) {
        const yRatio = containerHeight / textRect.height;
        setScaleY(yRatio);
        setLineHeight(yRatio);
      }
    });
  }, [chars.length, maxFontSize, minFontSize, scale]);

  useEffect(() => {
    const debouncedSetSize = debounce(setSize, 100);
    debouncedSetSize();
    window.addEventListener("resize", debouncedSetSize);

    return () => {
      window.removeEventListener("resize", debouncedSetSize);
    };
  }, [setSize]);

  useEffect(() => {
    let rafId = 0;

    const animate = () => {
      mouseRef.current.x += (cursorRef.current.x - mouseRef.current.x) / 14;
      mouseRef.current.y += (cursorRef.current.y - mouseRef.current.y) / 14;

      if (titleRef.current) {
        const titleRect = titleRef.current.getBoundingClientRect();
        const maxDistance = titleRect.width / 2;

        spansRef.current.forEach((span) => {
          if (!span) {
            return;
          }

          const rect = span.getBoundingClientRect();
          const charCenter = {
            x: rect.x + rect.width / 2,
            y: rect.y + rect.height / 2,
          };
          const d = distanceBetween(mouseRef.current, charCenter);
          const wdth = width ? Math.floor(getAttr(d, maxDistance, 72, 150)) : 100;
          const wght = weight
            ? Math.floor(getAttr(d, maxDistance, 430, 850))
            : 400;
          const ital = italic ? getAttr(d, maxDistance, 0, 1).toFixed(2) : "0";
          const opacity = alpha ? getAttr(d, maxDistance, 0, 1).toFixed(2) : "1";
          const nextSettings = `'wght' ${wght}, 'wdth' ${wdth}, 'ital' ${ital}`;

          if (span.style.fontVariationSettings !== nextSettings) {
            span.style.fontVariationSettings = nextSettings;
          }

          if (alpha && span.style.opacity !== opacity) {
            span.style.opacity = opacity;
          }
        });
      }

      rafId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [alpha, italic, weight, width]);

  const styleElement = useMemo(
    () => (
      <style>{`
        @import url("${fontUrl}");

        .text-pressure-flex {
          display: flex;
          justify-content: space-between;
        }

        .text-pressure-stroke span {
          position: relative;
          color: ${textColor};
        }

        .text-pressure-stroke span::after {
          content: attr(data-char);
          position: absolute;
          left: 0;
          top: 0;
          z-index: -1;
          color: transparent;
          -webkit-text-stroke-width: 2px;
          -webkit-text-stroke-color: ${strokeColor};
        }
      `}</style>
    ),
    [fontUrl, strokeColor, textColor],
  );

  const dynamicClassName = [
    className,
    flex ? "text-pressure-flex" : "",
    stroke ? "text-pressure-stroke" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full bg-transparent"
      aria-label={text}
    >
      {styleElement}
      <h1
        ref={titleRef}
        className={dynamicClassName}
        style={{
          color: textColor,
          fontFamily,
          fontSize,
          fontWeight: 120,
          lineHeight,
          margin: 0,
          textAlign,
          textTransform,
          transform: `scale(1, ${scaleY})`,
          transformOrigin: "center top",
          userSelect: "none",
          whiteSpace: "nowrap",
          width: "100%",
        }}
      >
        {chars.map((char, index) => (
          <span
            key={`${char}-${index}`}
            ref={(element) => {
              spansRef.current[index] = element;
            }}
            data-char={char}
            style={{
              display: "inline-block",
              color: stroke ? undefined : textColor,
            }}
          >
            {char === " " ? "\u00A0" : char}
          </span>
        ))}
      </h1>
    </div>
  );
}

export default TextPressure;
