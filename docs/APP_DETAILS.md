# Echo Message: Detailed Application Documentation

## 1. Executive Summary
**Echo Message** is a sophisticated, real-time messaging platform designed and maintained by lead developer **Abdul-Kaium**. Built on a modern tech stack (Next.js 15, React 18, Tailwind CSS, ShadCN UI, and Firebase), the application blends high-performance communication with an immersive, gamified user experience. Its standout feature is an integrated AI Assistant powered by Genkit, offering multiple personas and utility tools like image generation and music control.

---

## 2. Visual Identity & Color Palette
The application utilizes a highly dynamic CSS variable system defined in `src/app/globals.css`. It supports both Light and Dark modes, coupled with a multi-theme engine.

### 2.1 Core Color Logic
Colors are defined using HSL (Hue, Saturation, Lightness) values to allow for easy alpha-channel transparency (used extensively in "Transparent Mode").

*   **Primary (Brand Color):** Typically HSL `200 100% 50%` (Sky Blue) in the default theme. This color is used for action buttons, active navigation states, and the sender's message bubbles.
*   **Backgrounds:**
    *   *Light Mode:* Pure white (`0 0% 100%`) or off-white (`0 0% 98%`) for secondary surfaces.
    *   *Dark Mode:* Very dark gray (`0 0% 8%`) to provide deep contrast and reduce eye strain.
*   **Accents & Gradients:** The app frequently uses gradients for premium features (VIP sections) and header backgrounds. For example, the `bg-premium-gradient` blends primary and accent colors at a 135-degree angle.

### 2.2 Theme Variants
The app features an extensive list of themes, many of which are exclusive to VIP members:
*   **Sky Blue (Default):** Professional and airy.
*   **Light Green (VIP Default):** Natural and calming.
*   **Midnight:** Deep violets and blacks for high-contrast dark mode.
*   **Solaris:** Vibrant oranges and yellows inspired by sunlight.
*   **Forest:** Earthy greens and browns.
*   **Ocean:** Deep blues and teals.
*   **Crimson:** Bold reds and maroons.
*   **Wild Sugarcane:** Warm beige and muted greens.
*   **Monochrome:** Grayscale for a minimalist aesthetic.
*   **Sketchbook:** A unique theme using the `Comic Neue` font, paper textures, and hand-drawn style borders.
*   **Pioneer:** A slate-blue theme representing the "Developer" aesthetic.

---

## 3. UI Component Architecture
The app follows a modular React component structure, heavily utilizing **ShadCN UI** for accessibility and polished visuals.

### 3.1 Layout & Navigation
*   **Sidebar (Desktop):** A fixed 80-row (320px) sidebar on the left containing the `Logo`, `NotificationPopover`, `UserMenu`, and the `ChatList`. It uses a "Secondary" background to distinguish it from the main chat area.
*   **Header (Mobile):** A sticky top header that mirrors the sidebar's actions (Notifications, Gifts, Menu) but hides the `ChatList` behind a dedicated route.
*   **Chat List:** Each `ChatItem` features a large circular avatar, real-time online status indicators (green dots), and truncated last messages. It supports a context menu for blocking and deleting.

### 3.2 Chat Window & Messaging
The `ChatWindow` is the heart of the app.
*   **Message Bubbles:** Designed with high detail. Sent messages are aligned right with the primary theme color; received messages are aligned left with a muted gray background.
*   **Transparent Mode:** When enabled, bubbles lose their solid backgrounds and adopt a "glassmorphism" effect—blurred backdrops with semi-transparent borders.
*   **Custom Bubble Colors:** VIP users can override the default primary color for specific chats, choosing from 11 different presets (Red, Purple, Pink, etc.).
*   **Attachments:** Supports inline rendering of images, videos (via ReactPlayer), audio recordings (with a custom waveform visualizer), and documents.
*   **Swipe-to-Reply:** Users can drag any message bubble to the side to trigger a reply context, inspired by top-tier mobile messaging apps.

### 3.3 Dialogs & Modals
The app makes extensive use of the `Dialog` component for high-stakes interactions:
*   **UserProfileDialog:** A beautiful card-style view showing a user's join date, points, and a list of their earned badges.
*   **SelectBadgesDialog:** Allows users to pick which 2 badges to display next to their name and in what specific order.
*   **ScanQrDialog:** Uses `jsqr` to provide a real-time camera interface for adding contacts or redeeming gift codes.

---

## 4. The AI Assistant (Blue Bird / Genkit)
The integrated AI is not just a chatbot; it's a "simulated user" with the UID `blue_bird_ai_uid`.

### 4.1 Personas
*   **Blue Bird:** Friendly, witty, and exceptionally helpful.
*   **Green Leaf:** Wise, serene, and nature-loving.
*   **Echo Bot:** Logical, robotic, and data-driven.

### 4.2 Tool Use
The AI can autonomously decide to use tools:
*   `generateImage`: Calls Imagen 4 to create images based on user descriptions.
*   `playSongFromPlaylist`: Searches the user's saved music library and controls the global `MusicPlayerContext`.

---

## 5. Gamification & Economy
Echo Message features a multi-currency and leveled reward system.

### 5.1 Currencies
*   **Points:** Earned through interactions or promo codes. Used primarily to purchase VIP plans.
*   **Star Gems:** A rare currency used exclusively in the `BadgeUpgradePage` to level up cosmetic badges.

### 5.2 Badge Hierarchy
Badges are displayed as SVG icons next to usernames. They have multiple levels:
*   **Level 1 (Base):** Standard icons (e.g., 'C' for Creator, Checkmark for Verified).
*   **Level 2 (Pioneer/Patron):** Golden versions with subtle sparkle animations.
*   **Level 3 (Diamond):** Blue-diamond themed icons with pulse effects.
*   **Level 4 (Ruby):** Deep red, high-detail icons.
*   **Level 5 (Emerald):** The highest tier, featuring intricate green gem designs.

---

## 6. Technical Architecture
### 6.1 Firebase Integration
*   **Firestore:** Stores users, chats, messages, gifts, and promo codes. The data structure is optimized for real-time listeners (`onSnapshot`).
*   **Storage:** Handles avatar uploads and chat attachments.
*   **Auth:** Password-based authentication with mandatory email verification.
*   **Messaging (FCM):** Used for push notifications when users are offline.

### 6.2 State Management
*   **AuthContext:** Manages user session and profile synchronization with Firestore.
*   **VIPContext:** Calculates feature access (VIP, Dev, Creator) in real-time.
*   **MusicPlayerContext:** A persistent audio state that keeps music playing even while navigating between different chats or settings.
*   **SoundContext:** Handles UI sound effects (message sent, recording start, etc.).

---

## 7. Security & Rules
The application is governed by strict `firestore.rules`.
*   **Privacy:** Users can only read messages in chats where their UID is in the `participants` array.
*   **Verification:** Only the "Dev Team" (users with `isDevTeam: true`) can create promo codes or approve feature suggestions.
*   **Safety:** A "Block" system prevents unwanted communication, and a "Trash" system allows for the recovery of accidentally deleted conversations.

---

## 8. Conclusion
Echo Message is a feature-complete, production-ready prototype that prioritizes user expression through its deep theming and badge systems, while maintaining a high standard of technical robustness through its Firebase-backed real-time architecture and Genkit-powered AI integrations.