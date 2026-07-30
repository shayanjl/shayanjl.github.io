"use client"

import * as React from "react"
import BriefcaseBusiness from "lucide-react/dist/esm/icons/briefcase-business.mjs"
import ChevronRight from "lucide-react/dist/esm/icons/chevron-right.mjs"
import Code2 from "lucide-react/dist/esm/icons/code-2.mjs"
import Download from "lucide-react/dist/esm/icons/download.mjs"
import Mail from "lucide-react/dist/esm/icons/mail.mjs"
import Menu from "lucide-react/dist/esm/icons/menu.mjs"
import Monitor from "lucide-react/dist/esm/icons/monitor.mjs"
import Moon from "lucide-react/dist/esm/icons/moon.mjs"
import Sun from "lucide-react/dist/esm/icons/sun.mjs"
import X from "lucide-react/dist/esm/icons/x.mjs"
import { motion, useScroll } from "motion/react"

import { Button } from "@/components/ui/button"
import { InfiniteSlider } from "@/components/ui/infinite-slider"
import { ProgressiveBlur } from "@/components/ui/progressive-blur"
import { cn } from "@/lib/utils"

const menuItems = [
  { name: "About", href: "#about" },
  { name: "Projects", href: "#projects" },
  { name: "Publications", href: "#publications" },
  { name: "Gallery", href: "#gallery" },
  { name: "Contact", href: "#contact" },
]

const researchTools = [
  { name: "Julia", color: "#9558B2" },
  { name: "R", color: "#276DC3" },
  { name: "Python", color: "#FFD43B" },
  { name: "Transcriptomics", color: "#2BC8B7" },
  { name: "Systems Biology", color: "#00D4FF" },
  { name: "Machine Learning", color: "#9B99FE" },
  { name: "ODE Modelling", color: "#4A9EFF" },
  { name: "Global Sensitivity Analysis", color: "#57D38C" },
]

type ThemeMode = "auto" | "dark" | "light"

const themeOrder: Record<ThemeMode, ThemeMode> = {
  auto: "dark",
  dark: "light",
  light: "auto",
}

const themeLabels: Record<ThemeMode, string> = {
  auto: "Use automatic theme",
  dark: "Use dark theme",
  light: "Use light theme",
}

function applyTheme(mode: ThemeMode) {
  if (mode === "auto") {
    document.documentElement.removeAttribute("data-theme")
  } else {
    document.documentElement.setAttribute("data-theme", mode)
  }
  window.localStorage.setItem("theme", mode)
}

function ThemeIcon({ mode }: { mode: ThemeMode }) {
  if (mode === "dark") return <Moon className="size-4" aria-hidden="true" />
  if (mode === "light") return <Sun className="size-4" aria-hidden="true" />
  return <Monitor className="size-4" aria-hidden="true" />
}

export function HeroSection() {
  return (
    <>
      <HeroHeader />
      <section
        id="home"
        className="portfolio-hero-section relative isolate overflow-hidden bg-background"
      >
        <div className="absolute inset-1 overflow-hidden rounded-[1.75rem] border border-border/70 sm:rounded-[2.5rem] lg:rounded-[3rem]">
          <video
            autoPlay
            loop
            muted
            playsInline
            poster="assets/img/bg-pattern.png"
            className="portfolio-hero-video size-full object-cover"
            src="https://ik.imagekit.io/lrigu76hy/tailark/dna-video.mp4?updatedAt=1745736251477"
          />
          <div className="portfolio-hero-overlay absolute inset-0" />
          <div className="portfolio-hero-grid absolute inset-0" />
        </div>

        <div className="relative z-10 mx-auto flex min-h-[720px] max-w-7xl items-center px-6 pb-24 pt-36 md:min-h-[780px] md:pb-28 md:pt-44 lg:min-h-[850px] lg:px-12 lg:pb-36 lg:pt-56">
          <div className="mx-auto w-full max-w-3xl text-center lg:mx-0 lg:text-left">
            <div className="mb-8 inline-flex items-center gap-3 rounded-full border border-border/80 bg-background/55 px-3 py-2 text-sm text-muted-foreground shadow-lg backdrop-blur-xl">
              <img
                src="assets/img/profile.jpg"
                alt=""
                className="size-8 rounded-full border border-border object-cover"
              />
              <span>Bioinformatics / Systems Biology / ML</span>
            </div>

            <h1 className="max-w-3xl text-balance font-display text-5xl font-semibold leading-[0.98] tracking-[-0.045em] text-foreground sm:text-6xl md:text-7xl xl:text-[5.5rem]">
              Turning biological data into{" "}
              <span className="portfolio-hero-accent">insight.</span>
            </h1>

            <p className="mx-auto mt-8 max-w-2xl text-balance text-lg leading-8 text-muted-foreground md:text-xl lg:mx-0">
              I build reproducible computational analyses across transcriptomics,
              mathematical modelling, and machine learning, using R, Python, and
              Julia to answer biomedical research questions.
            </p>

            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row lg:justify-start">
              <Button
                asChild
                size="lg"
                className="h-12 rounded-full pl-6 pr-4 text-base"
              >
                <a href="#projects">
                  <span>Explore my work</span>
                  <ChevronRight className="ml-1 size-5" aria-hidden="true" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-12 rounded-full px-6 text-base"
              >
                <a href="ShayanJL.pdf" target="_blank" rel="noopener">
                  <Download className="mr-2 size-4" aria-hidden="true" />
                  <span>Download CV</span>
                </a>
              </Button>
            </div>

            <div className="mt-8 flex items-center justify-center gap-2 lg:justify-start">
              <a
                className="portfolio-social-link"
                href="https://github.com/Shayanjl"
                target="_blank"
                rel="noopener"
                aria-label="GitHub profile"
              >
                <Code2 className="size-4" aria-hidden="true" />
              </a>
              <a
                className="portfolio-social-link"
                href="https://www.linkedin.com/in/shayanjl"
                target="_blank"
                rel="noopener"
                aria-label="LinkedIn profile"
              >
                <BriefcaseBusiness className="size-4" aria-hidden="true" />
              </a>
              <a
                className="portfolio-social-link"
                href="mailto:shayanjalali.bioinformatics@gmail.com"
                aria-label="Email Shayan Jalali"
              >
                <Mail className="size-4" aria-hidden="true" />
              </a>
              <a
                className="portfolio-orcid-link"
                href="https://orcid.org/0009-0005-3909-2920"
                target="_blank"
                rel="noopener"
              >
                ORCID
              </a>
            </div>
          </div>
        </div>

        <div className="relative z-10 border-y border-border/70 bg-background/75 backdrop-blur-2xl">
          <div className="mx-auto flex max-w-7xl flex-col items-center px-6 md:flex-row lg:px-12">
            <div className="shrink-0 py-5 md:w-44 md:border-r md:border-border/70 md:pr-6">
              <p className="text-center font-mono text-xs uppercase tracking-[0.18em] text-muted-foreground md:text-right">
                Working across
              </p>
            </div>
            <div className="relative w-full overflow-hidden py-5 md:w-[calc(100%-11rem)]">
              <InfiniteSlider
                duration={34}
                durationOnHover={58}
                gap={48}
                className="px-8"
              >
                {researchTools.map((tool) => (
                  <div
                    key={tool.name}
                    className="flex shrink-0 items-center gap-2 text-sm font-medium text-foreground"
                  >
                    <span
                      className="size-2 rounded-full shadow-[0_0_12px_currentColor]"
                      style={{ backgroundColor: tool.color, color: tool.color }}
                      aria-hidden="true"
                    />
                    <span>{tool.name}</span>
                  </div>
                ))}
              </InfiniteSlider>

              <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-gradient-to-r from-background to-transparent" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-background to-transparent" />
              <ProgressiveBlur
                className="pointer-events-none absolute left-0 top-0 h-full w-20"
                direction="left"
                blurIntensity={1}
              />
              <ProgressiveBlur
                className="pointer-events-none absolute right-0 top-0 h-full w-20"
                direction="right"
                blurIntensity={1}
              />
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function HeroHeader() {
  const [menuOpen, setMenuOpen] = React.useState(false)
  const [scrolled, setScrolled] = React.useState(false)
  const [theme, setTheme] = React.useState<ThemeMode>("auto")
  const { scrollYProgress } = useScroll()

  React.useEffect(() => {
    const stored = window.localStorage.getItem("theme")
    const initialTheme: ThemeMode =
      stored === "dark" || stored === "light" || stored === "auto"
        ? stored
        : "auto"
    setTheme(initialTheme)
    applyTheme(initialTheme)
  }, [])

  React.useEffect(() => {
    return scrollYProgress.on("change", (latest) => {
      setScrolled(latest > 0.015)
    })
  }, [scrollYProgress])

  const cycleTheme = () => {
    const nextTheme = themeOrder[theme]
    setTheme(nextTheme)
    applyTheme(nextTheme)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-[300] w-full px-2 pt-2">
      <nav
        aria-label="Primary navigation"
        className={cn(
          "mx-auto max-w-7xl rounded-3xl border border-transparent px-4 transition-all duration-300 sm:px-6 lg:px-8",
          (scrolled || menuOpen) &&
            "border-border/70 bg-background/80 shadow-2xl shadow-black/10 backdrop-blur-2xl",
        )}
      >
        <motion.div
          className={cn(
            "relative flex flex-wrap items-center justify-between gap-4 py-4 duration-200 lg:flex-nowrap lg:gap-6 lg:py-6",
            scrolled && "lg:py-4",
          )}
        >
          <a
            href="#home"
            aria-label="Shayan Jalali home"
            className="flex items-center gap-3 text-foreground"
            onClick={() => setMenuOpen(false)}
          >
            <span className="portfolio-monogram grid size-9 place-items-center rounded-xl font-display text-xs font-bold tracking-tight text-slate-950">
              SJ
            </span>
            <span className="font-display text-sm font-semibold tracking-[0.12em] sm:text-base">
              SHAYAN JALALI
            </span>
          </a>

          <div className="hidden items-center gap-1 lg:flex">
            {menuItems.map((item) => (
              <a
                key={item.name}
                href={item.href}
                className="rounded-full px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {item.name}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="size-9 rounded-full"
              aria-label={`${themeLabels[theme]}. Activate to switch theme.`}
              onClick={cycleTheme}
            >
              <ThemeIcon mode={theme} />
            </Button>
            <Button
              asChild
              size="sm"
              className="hidden rounded-full px-4 sm:inline-flex"
            >
              <a href="#contact">Let&apos;s connect</a>
            </Button>
            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="relative grid size-9 cursor-pointer place-items-center rounded-full border border-border bg-background/40 text-foreground lg:hidden"
            >
              <Menu
                className={cn(
                  "absolute size-5 transition-all duration-200",
                  menuOpen && "rotate-180 scale-0 opacity-0",
                )}
                aria-hidden="true"
              />
              <X
                className={cn(
                  "absolute size-5 -rotate-180 scale-0 opacity-0 transition-all duration-200",
                  menuOpen && "rotate-0 scale-100 opacity-100",
                )}
                aria-hidden="true"
              />
            </button>
          </div>

          <div
            className={cn(
              "hidden w-full border-t border-border/70 pb-2 pt-4 lg:hidden",
              menuOpen && "block",
            )}
          >
            <div className="grid gap-1">
              {menuItems.map((item) => (
                <a
                  key={item.name}
                  href={item.href}
                  className="rounded-xl px-3 py-3 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                  onClick={() => setMenuOpen(false)}
                >
                  {item.name}
                </a>
              ))}
              <a
                href="#contact"
                className="mt-1 rounded-xl bg-primary px-3 py-3 text-center text-sm font-semibold text-primary-foreground sm:hidden"
                onClick={() => setMenuOpen(false)}
              >
                Let&apos;s connect
              </a>
            </div>
          </div>
        </motion.div>
      </nav>
    </header>
  )
}
