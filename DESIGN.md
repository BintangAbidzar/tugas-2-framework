---
name: "SD Muhammadiyah 19 Kemlayan"
description: "Portal informasi institusi pendidikan dasar berstatus Amal Usaha Muhammadiyah (AUM pendidikan) di Kota Surakarta."
colors:
  primary: "#0B7A3E"
  deep-green: "#07552E"
  pure-white: "#FFFFFF"
  soft-green: "#EAF4EC"
  heritage-gold: "#C49A45"
  charcoal: "#242824"
typography:
  display:
    fontFamily: "Newsreader, Lora, Georgia, serif"
    fontWeight: 700
  body:
    fontFamily: "Plus Jakarta Sans, system-ui, sans-serif"
    fontWeight: 400
  mono:
    fontFamily: "JetBrains Mono, monospace"
    fontWeight: 500
rounded:
  sm: "6px"
  md: "10px"
spacing:
  sm: "8px"
  md: "16px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.pure-white}"
    rounded: "{rounded.sm}"
    padding: "12px 28px"
  button-primary-hover:
    backgroundColor: "{colors.deep-green}"
---

# Design System: SD Muhammadiyah 19 Kemlayan (Modern Muhammadiyah Identity)

## Overview

**Creative North Star: "Modern Muhammadiyah Excellence"**

Portal informasi institusi pendidikan dasar SD Muhammadiyah 19 Kemlayan dirancang ulang dengan identitas visual sekolah Muhammadiyah modern yang profesional, bersih, dan berwibawa. Menggunakan palet hijau segar, latar putih bersih, aksen gold elegan, dan footer deep green yang kontras.

**Key Characteristics:**
- Primary Green (`#0B7A3E`) sebagai warna identitas utama.
- Pure White (`#FFFFFF`) sebagai background dominan dan Soft Green (`#EAF4EC`) untuk variasi section.
- Heritage Gold (`#C49A45`) sebagai aksen eksklusif.
- Deep Green (`#07552E`) dan Charcoal (`#242824`) untuk footer dan area kontras tinggi.
- Transisi halus, animasi scroll reveal, entrance animasi pada hero, dan counter statistik.

## Colors

### Primary
- **Primary Green** (#0B7A3E): Warna identitas utama sekolah, tombol utama, dan heading utama.
- **Deep Green** (#07552E): Footer, area kontras, dan hover states dalam.

### Neutral & Variations
- **Pure White** (#FFFFFF): Background dominan dan kartu konten.
- **Soft Green** (#EAF4EC): Variasi section dan blok sorotan ringan.
- **Charcoal** (#242824): Teks utama yang tajam dan mudah dibaca (WCAG AA compliant).
- **Heritage Gold** (#C49A45): Aksen eksklusif untuk badge, garis penekanan, dan sorotan khusus.

## Typography

**Display/Heading Font:** Newsreader / Lora (serif)
**Body Font:** Plus Jakarta Sans (sans-serif)
**Metadata Font:** JetBrains Mono (monospaced)

## Animations & Motion

- **Hero Entrance:** Fade dan upward movement secara bertahap (duration 500ms).
- **Scroll Reveal:** Intersection Observer untuk memunculkan section saat memasuki viewport (berjalan sekali).
- **Image Hover:** Subtle image zoom (`scale-105`) dengan transisi smooth (duration 400ms).
- **Statistics Counter:** Angka statistik menghitung naik dari 0 menuju nilai aslinya saat tampil di layar.
- **Navigation & Buttons:** Underline movement pada hover, active indicator yang jelas, serta feedback klik yang halus.
