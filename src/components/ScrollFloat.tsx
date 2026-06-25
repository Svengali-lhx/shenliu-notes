import {
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./ScrollFloat.css";

gsap.registerPlugin(ScrollTrigger);

type ScrollFloatProps = {
  children: ReactNode;
  scrollContainerRef?: RefObject<HTMLElement | null>;
  containerClassName?: string;
  textClassName?: string;
  animationDuration?: number;
  ease?: string;
  scrollStart?: string;
  scrollEnd?: string;
  stagger?: number;
  as?: "h1" | "h2" | "p";
};

function ScrollFloat({
  children,
  scrollContainerRef,
  containerClassName = "",
  textClassName = "",
  animationDuration = 1.2,
  ease = "power3.out",
  scrollStart = "top bottom-=4%",
  scrollEnd = "top center+=18%",
  stagger = 0.02,
  as: Tag = "h2",
}: ScrollFloatProps) {
  const containerRef = useRef<HTMLHeadingElement | HTMLParagraphElement | null>(
    null,
  );

  const splitText = useMemo(() => {
    const text = typeof children === "string" ? children : "";

    return Array.from(text).map((char, index) => (
      <span className="scroll-float-char" key={`${char}-${index}`}>
        {char === " " ? "\u00A0" : char}
      </span>
    ));
  }, [children]);

  useEffect(() => {
    const element = containerRef.current;

    if (!element) {
      return;
    }

    const scroller = scrollContainerRef?.current ?? window;
    const charElements = element.querySelectorAll(".scroll-float-char");

    const animation = gsap.fromTo(
      charElements,
      {
        opacity: 0,
        yPercent: 92,
        scaleY: 1.32,
        scaleX: 0.9,
        transformOrigin: "50% 0%",
        willChange: "opacity, transform",
        force3D: true,
      },
      {
        duration: animationDuration,
        ease,
        opacity: 1,
        yPercent: 0,
        scaleY: 1,
        scaleX: 1,
        stagger,
        scrollTrigger: {
          trigger: element,
          scroller,
          start: scrollStart,
          end: scrollEnd,
          scrub: 1.15,
        },
      },
    );

    ScrollTrigger.refresh();

    return () => {
      animation.scrollTrigger?.kill();
      animation.kill();
    };
  }, [
    animationDuration,
    ease,
    scrollContainerRef,
    scrollEnd,
    scrollStart,
    stagger,
  ]);

  return (
    <Tag ref={containerRef} className={`scroll-float ${containerClassName}`}>
      <span className={`scroll-float-text ${textClassName}`}>{splitText}</span>
    </Tag>
  );
}

export default ScrollFloat;
