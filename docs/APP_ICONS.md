# Echo Message - Brand & UI Icon Assets (SVG)

This document contains the raw SVG source code for the "Echo Message" visual identity. These are optimized for use as Vector Assets in Android Studio or for web development.

---

## 1. App Launcher Icons (Android / iOS)

### 1.1 Primary Launcher Icon (Blue Bird / Bubble)
This is the standalone "bubble" icon used as the main app icon on a user's home screen.

```xml
<svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg">
  <path d="M6 1.716h28a6 6 0 0 1 6 6v16a6 6 0 0 1-6 6h-13.916l-12.888 9.616A2 2 0 0 1 4 37.728v-8.012a4 4 0 0 1-4-4v-18a6 6 0 0 1 6-6zm20 18a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm-12 0a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" fill="#00A3FF" />
</svg>
```

### 1.2 Green Leaf Avatar (AI Persona)
The wise, serene nature-themed AI avatar icon.

```xml
<svg viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/>
  <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>
</svg>
```

### 1.3 Blue Bird Avatar (Main Persona)
The witty and intelligent AI assistant icon.

```xml
<svg viewBox="0 0 24 24" fill="none" stroke="#00A3FF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <path d="M22 4s-.7 2.1-2 3.4c1.6 10-8 16-18 7 1 2.2 3.8 4.4 6.5 4.3 1.5-.1 2.7-1.1 3.5-2.2-1.3-.1-2.8-.8-3.5-2.2.8.1 1.5.1 2.2.1 1.2 0 2.3-.4 3.2-1.1-1.2-.2-2.5-1-3.2-2.6.4.1.8.1 1.2.1.9 0 1.7-.2 2.4-.7-1.1-.2-2.1-1.1-2.4-2.4.3.1.7.1 1 .1.7 0 1.4-.1 2.1-.4-1.3-.3-2.4-1.4-2.4-2.8s.2-2.8 1.1-3.8c0 0 4.5 5.6 10.5 5.9z"/>
</svg>
```

### 1.4 Echo Bot Avatar (Logical Persona)
The robotic, fact-driven AI assistant icon.

```xml
<svg viewBox="0 0 24 24" fill="none" stroke="#64748B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <rect width="16" height="12" x="4" y="8" rx="2" />
  <path d="M12 8V4H8" />
  <path d="M2 14h2" />
  <path d="M20 14h2" />
  <path d="M15 13v2" />
  <path d="M9 13v2" />
</svg>
```

---

## 2. Branding (Full Logo)

### 2.1 ECHO Wordmark
Used in the header and sidebar, consisting of the icon and the text.

```xml
<svg viewBox="-2 -2 140 45" xmlns="http://www.w3.org/2000/svg">
  <!-- Icon Part -->
  <g transform="scale(2)">
    <path d="M3 .858h14a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3h-6.958l-6.444 4.808A1 1 0 0 1 2 18.864v-4.006a2 2 0 0 1-2-2v-9a3 3 0 0 1 3-3zm10 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zm-6 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" fill="#00A3FF" />
  </g>
  <!-- Text Part (ECHO) -->
  <g transform="translate(50, -1.8) scale(0.5)">
    <!-- E -->
    <g transform="translate(10,20)">
      <rect x="0" y="0" width="20" height="8" rx="2" fill="#00A3FF" />
      <rect x="0" y="12" width="16" height="8" rx="2" fill="#00A3FF" />
      <rect x="0" y="24" width="20" height="8" rx="2" fill="#00A3FF" />
    </g>
    <!-- C -->
    <path d="M55 20 a15 15 0 0 0 0 30" stroke="#00A3FF" fill="none" stroke-width="6" />
    <!-- H -->
    <g>
      <rect x="70" y="20" width="6" height="30" rx="2" fill="#00A3FF" />
      <rect x="90" y="20" width="6" height="30" rx="2" fill="#00A3FF" />
      <rect x="70" y="32" width="26" height="6" rx="2" fill="#00A3FF" />
    </g>
    <!-- O -->
    <circle cx="120" cy="35" r="12" stroke="#00A3FF" stroke-width="6" fill="none" />
  </g>
</svg>
```

---

## 3. Status & Reward Badges

### 3.1 VIP Badge (Crown)
```xml
<svg viewBox="0 0 24 24" fill="none" stroke="#EAB308" stroke-width="2" xmlns="http://www.w3.org/2000/svg">
  <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7Z" />
</svg>
```

### 3.2 Verified Badge (Check)
```xml
<svg viewBox="0 0 24 24" fill="#00A3FF" fill-opacity="0.2" stroke="#00A3FF" stroke-width="2" xmlns="http://www.w3.org/2000/svg">
  <circle cx="12" cy="12" r="10" />
  <path d="m9 12 2 2 4-4" stroke-linecap="round" stroke-linejoin="round" />
</svg>
```

### 3.3 Creator Badge ("C")
```xml
<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="12" cy="12" r="10" fill="#9333EA" stroke="#6B21A8" stroke-width="1.5" />
  <text x="12" y="16.5" text-anchor="middle" font-family="Arial" font-size="12" font-weight="bold" fill="white">C</text>
</svg>
```

### 3.4 Developer Badge (Wrench)
```xml
<svg viewBox="0 0 24 24" fill="none" stroke="#2563EB" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" xmlns="http://www.w3.org/2000/svg">
  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
</svg>
```
