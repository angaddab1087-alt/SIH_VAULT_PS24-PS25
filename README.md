# SIH_VAULT_PS24-PS25
A sleek, fully-static single-page application built with React, Tailwind CSS, and Framer Motion to showcase the Top 20 Smart India Hackathon (SIH) problem statements. Features glassmorphism UI, shared-element modal transitions, and Google Forms integration.

# 🏆 SIH Vault

A modern, high-performance single-page application showcasing the Top 20 winning problem statements from the Smart India Hackathon (2024 & 2025). 

Built entirely client-side with zero backend dependencies, this vault offers a premium browsing experience featuring glassmorphism design, physics-based animations, and seamless external integrations.

## ✨ Features

- **Segmented Browsing:** Quickly toggle between 2024 and 2025 problem statements.
- **Responsive Glassmorphism Grid:** A 1-to-5 column adaptive grid using modern dark-theme aesthetics (`#0A0A0F`), ambient background glows, and subtle border hover effects.
- **Fluid Modal Transitions:** Powered by Framer Motion, cards expand into fully scrollable modals with smooth, spring-based animations and shrink back to their exact grid position when closed.
- **Smart Internal Scrolling:** Modal descriptions are deeply scrollable without locking the main page background, converting to a near-fullscreen sheet on mobile devices.
- **One-Click Logging:** Direct integration with Google Forms via a dynamic "Log this pick →" button, supporting URL query parameters to pre-fill the Problem Statement ID.

## 🛠 Tech Stack

- **Framework:** React (or Next.js)
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion (for spring mechanics & `layoutId` transitions)
- **Typography:** Space Grotesk (Headings) & Inter (Body) via Google Fonts

## 🚀 Quick Start

1. Clone the repository:
   ```bash
   git clone [https://github.com/yourusername/sih-vault.git](https://github.com/yourusername/sih-vault.git)
