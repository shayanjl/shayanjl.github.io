import * as React from "react"
import { createRoot } from "react-dom/client"

import { HeroSection } from "@/components/ui/hero-section-5"
import "./hero.css"

const rootElement = document.getElementById("portfolio-hero-root")

if (rootElement) {
  createRoot(rootElement).render(
    <React.StrictMode>
      <HeroSection />
    </React.StrictMode>,
  )
}
