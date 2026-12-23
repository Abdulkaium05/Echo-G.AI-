# Echo Message - Deployment Guide

This is a modern messaging application built with Next.js 15, Firebase, and Genkit AI.

## How to Host on Vercel

To host this application on Vercel, follow these steps:

### 1. Environment Variables
You must add the following environment variables in your Vercel Project Settings (Settings > Environment Variables):

| Variable Name | Description |
|---------------|-------------|
| `GEMINI_API_KEY` | Your Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey). |
| `FCM_SERVER_KEY` | (Optional) Firebase Cloud Messaging Server Key for push notifications. |
| `NEXT_PUBLIC_VAPID_KEY` | (Optional) Public VAPID key for web push notifications found in Firebase Console > Project Settings > Cloud Messaging. |

### 2. Firebase Configuration
The Firebase client-side configuration is already included in `src/firebase/config.ts`. Ensure your Firebase project's **Authentication** (Email/Password) and **Firestore** are enabled.

### 3. Deployment Steps
1. Push your code to a GitHub, GitLab, or Bitbucket repository.
2. Connect your repository to Vercel.
3. Add the environment variables listed above.
4. Click **Deploy**.

## Tech Stack
- **Framework:** Next.js 15 (App Router)
- **Styling:** Tailwind CSS + ShadCN UI
- **Backend:** Firebase (Auth, Firestore, Storage)
- **AI Engine:** Genkit + Google Gemini 1.5 Flash
- **Icons:** Lucide React

## Support
Created and maintained by **Abdul-Kaium**.
