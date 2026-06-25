import { type MouseEvent, useRef } from "react";
import "./InteractiveIndexPanel.css";

const indexItems = [
  {
    number: "01",
    label: "Prompt",
    title: "提示词与上下文",
    desc: "把零散想法整理成可复用的表达方式。",
  },
  {
    number: "02",
    label: "Tools",
    title: "工具与网站收藏",
    desc: "筛选真正能进入日常工作流的入口。",
  },
  {
    number: "03",
    label: "Workflow",
    title: "自动化工作流",
    desc: "让重复动作变成稳定、安静的系统。",
  },
  {
    number: "04",
    label: "Notes",
    title: "个人观察",
    desc: "记录 AI 如何改变学习、创造与表达。",
  },
];

function InteractiveIndexPanel() {
  const panelRef = useRef<HTMLDivElement | null>(null);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    const panel = panelRef.current;

    if (!panel) {
      return;
    }

    const rect = panel.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const xPercent = x / rect.width - 0.5;
    const yPercent = y / rect.height - 0.5;

    panel.style.setProperty("--panel-x", `${x}px`);
    panel.style.setProperty("--panel-y", `${y}px`);
    panel.style.setProperty("--tilt-x", `${yPercent * -6}deg`);
    panel.style.setProperty("--tilt-y", `${xPercent * 6}deg`);

    panel.querySelectorAll<HTMLElement>(".index-row").forEach((row, index) => {
      const depth = (index + 1) * 2.5;
      row.style.setProperty("--shift-x", `${xPercent * depth}px`);
      row.style.setProperty("--shift-y", `${yPercent * depth}px`);
    });
  };

  const handleMouseLeave = () => {
    const panel = panelRef.current;

    if (!panel) {
      return;
    }

    panel.style.setProperty("--tilt-x", "0deg");
    panel.style.setProperty("--tilt-y", "0deg");

    panel.querySelectorAll<HTMLElement>(".index-row").forEach((row) => {
      row.style.setProperty("--shift-x", "0px");
      row.style.setProperty("--shift-y", "0px");
    });
  };

  return (
    <div
      ref={panelRef}
      className="interactive-index glass-panel animate-fade-rise-delay-2 rounded-2xl px-6 py-6 lg:mb-6"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <div className="relative">
        <div className="mb-6 flex items-center justify-between border-b border-black/10 pb-4">
          <p className="text-xs tracking-[0.24em] text-[#8a837b]">
            PERSONAL AI INDEX
          </p>
          <span className="h-[2px] w-7 rounded-full bg-black/45" />
        </div>

        <div className="space-y-1">
          {indexItems.map((item) => (
            <div key={item.number} className="index-row">
              <div className="flex items-start gap-4">
                <span className="mt-1 w-8 shrink-0 text-xs text-[#8a837b]">
                  {item.number}
                </span>
                <div>
                  <p className="text-xs text-[#8a837b]">{item.label}</p>
                  <h3 className="mt-1 text-base tracking-[-0.02em] text-black">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-[#66615b]">
                    {item.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default InteractiveIndexPanel;
