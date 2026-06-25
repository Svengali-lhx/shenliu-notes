import { useEffect, useState } from "react";
import GradientBlinds from "./components/GradientBlinds";
import InteractiveIndexPanel from "./components/InteractiveIndexPanel";
import RotatingText from "./components/RotatingText";
import ScrollFloat from "./components/ScrollFloat";
import SpotlightCard from "./components/SpotlightCard";
import TextPressure from "./components/TextPressure";

const navItems = [
  { label: "首页", href: "#home", sectionId: "home" },
  { label: "AI 内容", href: "#ai-content", sectionId: "ai-content" },
  { label: "工具收藏", href: "#tools", sectionId: "tools" },
  { label: "关于我", href: "#about", sectionId: "about" },
];

const essays = [
  {
    title: "OpenAI Prompt Engineering Guide",
    meta: "提示词 / 官方指南",
    source: "OpenAI Developers",
    href: "https://developers.openai.com/api/docs/guides/prompt-engineering",
    desc: "系统学习如何写清晰指令、拆分任务、提供上下文与示例，适合作为提示词工程的基础入口。",
  },
  {
    title: "Prompting Fundamentals",
    meta: "入门 / ChatGPT",
    source: "OpenAI Academy",
    href: "https://openai.com/academy/prompting/",
    desc: "面向普通用户的提示词基础教程，强调目标、语境、输出格式和迭代方式，适合快速建立使用习惯。",
  },
  {
    title: "Prompt Engineering Overview",
    meta: "提示词 / Claude",
    source: "Anthropic Docs",
    href: "https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview",
    desc: "从成功标准、评估和提示词调整角度理解模型协作，适合想把提示词变成稳定工作流的人。",
  },
  {
    title: "Effective Context Engineering for AI Agents",
    meta: "进阶 / AI Agent",
    source: "Anthropic Engineering",
    href: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
    desc: "解释为什么 Agent 不只需要好提示词，更需要管理上下文、工具、状态和反馈循环。",
  },
  {
    title: "Machine Learning Crash Course",
    meta: "基础 / 机器学习",
    source: "Google Developers",
    href: "https://developers.google.com/machine-learning/crash-course",
    desc: "Google 的机器学习速成课，包含视频、可视化和练习，适合补齐 AI 背后的基础概念。",
  },
  {
    title: "Generative AI for Beginners",
    meta: "课程 / 生成式 AI",
    source: "Microsoft",
    href: "https://github.com/microsoft/generative-ai-for-beginners",
    desc: "面向初学者和开发者的生成式 AI 课程，覆盖应用构建、提示词、RAG、Agent 等主题。",
  },
];

const tools = [
  "AI 写作",
  "知识管理",
  "设计灵感",
  "开发效率",
  "自动化工作流",
  "模型与 API",
];

function App() {
  const [activeSection, setActiveSection] = useState("home");
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window === "undefined") {
      return false;
    }

    return window.localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.sectionId))
      .filter((section): section is HTMLElement => Boolean(section));

    const updateActiveSection = () => {
      const current = sections.reduce(
        (closest, section) => {
          const top = Math.abs(section.getBoundingClientRect().top - 120);
          return top < closest.distance
            ? { id: section.id, distance: top }
            : closest;
        },
        { id: "home", distance: Number.POSITIVE_INFINITY },
      );

      setActiveSection(current.id);
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  useEffect(() => {
    window.localStorage.setItem("theme", isDarkMode ? "dark" : "light");
    document.documentElement.style.colorScheme = isDarkMode ? "dark" : "light";
  }, [isDarkMode]);

  return (
    <main
      className={`relative min-h-screen overflow-hidden bg-[linear-gradient(135deg,#fbfaf7_0%,#f7fbff_48%,#f5f2ec_100%)] pt-[84px] text-[#111111] ${
        isDarkMode ? "dark-mode" : ""
      }`}
    >
      <div className="gradient-background" aria-hidden="true">
        <GradientBlinds
          gradientColors={
            isDarkMode
              ? ["#0b0b0b", "#2b2b2b", "#111111", "#4a4a4a"]
              : ["#ffffff", "#e9ecef", "#f7f2ea", "#cfd5db"]
          }
          angle={isDarkMode ? 18 : 24}
          noise={isDarkMode ? 0.16 : 0.1}
          blindCount={18}
          blindMinWidth={72}
          mouseDampening={0.22}
          mirrorGradient
          spotlightRadius={0.68}
          spotlightSoftness={1.35}
          spotlightOpacity={isDarkMode ? 0.65 : 0.42}
          distortAmount={isDarkMode ? 5 : 4}
          shineDirection="left"
        />
      </div>
      <nav className="glass-nav fixed inset-x-0 top-0 z-20 px-6 py-5">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-6">
          <a
            href="#home"
            className="flex items-baseline gap-3 text-black"
            aria-label="深流笔记首页"
          >
            <span className="font-display text-2xl tracking-tight sm:text-3xl">
              深流笔记
            </span>
            <RotatingText
              texts={["创意", "Ideas", "想法", "Notes", "工具", "Tools"]}
              interval={2300}
              className="text-sm font-medium tracking-[0.14em] text-[#77716a] sm:text-[0.95rem]"
            />
          </a>

          <div className="hidden items-center gap-8 md:flex">
            {navItems.map((item) => {
              const isActive = activeSection === item.sectionId;

              return (
                <a
                  key={item.sectionId}
                  href={item.href}
                  className={`group relative pb-2 text-sm transition-colors ${
                    isActive ? "text-black" : "text-[#66615b] hover:text-black"
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute bottom-0 left-1/2 h-[2px] rounded-full bg-black/75 shadow-[0_0_12px_rgba(0,0,0,0.16)] transition-all duration-500 ease-out ${
                      isActive
                        ? "w-7 -translate-x-1/2 opacity-100"
                        : "w-0 -translate-x-1/2 opacity-0 group-hover:w-5 group-hover:opacity-45"
                    }`}
                  />
                </a>
              );
            })}
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-pressed={isDarkMode}
              aria-label={isDarkMode ? "切换到浅色模式" : "切换到暗色模式"}
              onClick={() => setIsDarkMode((current) => !current)}
              className="theme-toggle rounded-full px-4 py-2.5 text-sm transition-transform duration-300 hover:scale-[1.03]"
            >
              {isDarkMode ? "浅色" : "暗色"}
            </button>

            <a
              href="#contact"
              className="glass-button-dark rounded-full px-5 py-2.5 text-sm transition-transform duration-300 hover:scale-[1.03]"
            >
              联系我
            </a>
          </div>
        </div>
      </nav>

      <section
        id="home"
        className="relative z-10 overflow-hidden px-6 pb-24 pt-20 sm:pb-32 sm:pt-28"
      >
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-black/20 to-transparent" />
        <div className="mx-auto grid max-w-7xl items-end gap-14 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="animate-fade-rise text-sm tracking-[0.28em] text-[#7a746d]">
              AI / TOOLS / NOTES
            </p>
            <div className="mt-8 h-20 max-w-5xl sm:h-24 md:h-28">
              <TextPressure
                text="AI / NOTES"
                textColor={isDarkMode ? "#f7f5ef" : "#111111"}
                width
                weight
                italic={false}
                alpha={false}
                flex={false}
                stroke={false}
                scale={false}
                minFontSize={42}
                maxFontSize={96}
                textAlign="left"
                className="tracking-[-0.04em]"
              />
            </div>
            <h1 className="animate-fade-rise-delay mt-8 max-w-4xl font-display text-4xl font-normal leading-[1.08] tracking-[-0.04em] text-black sm:text-5xl md:text-6xl">
              记录 AI 时代的工具、思考与创造方式。
            </h1>
            <p className="animate-fade-rise-delay-2 mt-8 max-w-2xl text-base leading-8 text-[#66615b] sm:text-lg">
              我在这里分享 AI 工具、实践经验、效率网站与个人观察。关注技术如何帮助普通人更好地学习、创造与表达。
            </p>
            <div className="animate-fade-rise-delay-2 mt-12 flex flex-col gap-4 sm:flex-row">
              <a
                href="#ai-content"
                className="glass-button-dark rounded-full px-8 py-4 text-center text-sm transition-transform duration-300 hover:scale-[1.03]"
              >
                阅读内容
              </a>
              <a
                href="#tools"
                className="glass-button-light rounded-full px-8 py-4 text-center text-sm transition-transform duration-300 hover:scale-[1.03]"
              >
                查看工具
              </a>
            </div>
          </div>

          <InteractiveIndexPanel />
        </div>
      </section>

      <section id="ai-content" className="relative z-10 scroll-mt-28 px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-col justify-between gap-6 border-t border-black/10 pt-10 md:flex-row md:items-end">
            <div>
              <p className="text-sm text-[#7a746d]">AI 内容</p>
              <ScrollFloat
                containerClassName="mt-3 font-display text-4xl tracking-[-0.03em] sm:text-6xl"
                textClassName="leading-tight"
                animationDuration={1.25}
                stagger={0.022}
                ease="power3.out"
              >
                精选 AI 学习文章
              </ScrollFloat>
            </div>
            <p className="max-w-md text-sm leading-7 text-[#66615b]">
              这里先收录一批适合入门与进阶的官方资料，之后可以继续扩展成你的个人笔记和中文解读。
            </p>
          </div>

          <div className="mt-14 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {essays.map((essay) => (
              <SpotlightCard
                key={essay.title}
                className="glass-card rounded-lg p-6 transition-transform duration-300 hover:-translate-y-1"
                spotlightColor={
                  isDarkMode ? "rgba(255, 255, 255, 0.16)" : "rgba(0, 0, 0, 0.14)"
                }
              >
                <a
                  href={essay.href}
                  target="_blank"
                  rel="noreferrer"
                  className="relative block h-full"
                >
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-[#8a837b]">{essay.meta}</p>
                    <p className="text-xs text-[#8a837b]">{essay.source}</p>
                  </div>
                  <h3 className="mt-5 text-xl leading-7 tracking-[-0.02em]">
                    {essay.title}
                  </h3>
                  <p className="mt-5 text-sm leading-7 text-[#66615b]">
                    {essay.desc}
                  </p>
                  <p className="mt-6 text-sm text-black">阅读原文 →</p>
                </a>
              </SpotlightCard>
            ))}
          </div>
        </div>
      </section>

      <section id="tools" className="relative z-10 scroll-mt-28 px-6 py-24">
        <div className="mx-auto grid max-w-7xl gap-12 border-t border-black/10 pt-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-sm text-[#7a746d]">工具收藏</p>
            <ScrollFloat
              containerClassName="mt-3 font-display text-4xl tracking-[-0.03em] sm:text-6xl"
              textClassName="leading-tight"
              animationDuration={1.25}
              stagger={0.02}
              ease="power3.out"
            >
              为创造者整理的高质量入口
            </ScrollFloat>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {tools.map((tool) => (
              <a
                href="#contact"
                key={tool}
                className="glass-link-card flex items-center justify-between rounded-lg px-5 py-4 text-sm text-black"
              >
                <span className="relative">{tool}</span>
                <span className="relative text-[#8a837b]">→</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="relative z-10 scroll-mt-28 px-6 py-24">
        <div className="mx-auto grid max-w-7xl gap-12 border-t border-black/10 pt-10 lg:grid-cols-[0.8fr_1.2fr]">
          <p className="text-sm text-[#7a746d]">关于我</p>
          <div>
            <ScrollFloat
              containerClassName="font-display text-4xl leading-tight tracking-[-0.03em] sm:text-6xl"
              textClassName="leading-tight"
              animationDuration={1.25}
              stagger={0.02}
              ease="power3.out"
            >
              这里会逐渐成为你的个人 AI 档案。
            </ScrollFloat>
            <p className="mt-8 max-w-3xl text-base leading-8 text-[#66615b]">
              你可以在这里介绍自己的背景、正在学习或研究的方向、喜欢的工具、长期关注的问题，以及希望通过这个网站连接到什么样的人。
            </p>
          </div>
        </div>
      </section>

      <footer id="contact" className="relative z-10 px-6 py-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 border-t border-black/10 pt-8 text-sm text-[#66615b] sm:flex-row">
          <p>© 2026 深流笔记</p>
          <div className="flex gap-5">
            <a
              className="transition-colors hover:text-black"
              href="mailto:hello@example.com"
            >
              Email
            </a>
            <a className="transition-colors hover:text-black" href="#home">
              GitHub
            </a>
            <a className="transition-colors hover:text-black" href="#home">
              即刻 / 小红书
            </a>
          </div>
        </div>
      </footer>
    </main>
  );
}

export default App;
