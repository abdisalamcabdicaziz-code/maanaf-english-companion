# MAANAF — Personal English Tutor

Build a complete, mobile-first Progressive Web App (PWA) called "MAANAF — Personal English Tutor" inspired by the UI/UX of the "Langua" language learning app.

DESIGN & THEME:
- Warm coral-red primary brand color (#E54D42) with soft cream/off-white background (#FAF9F6), crisp white cards, rounded corners (20px), and clean typography (Plus Jakarta Sans / Inter).
- Custom app icon & logo: rounded coral-red square with a white speech bubble containing three dots and sound rays, plus a PWA manifest and service worker so the user can install it directly to their Android/iOS Home Screen.
- Language rule: The entire app interface, lessons, stories, AI tutor responses, and exams must be written and spoken in natural English, with a 1-tap "Turjun" (Translate to Somali) button on every single card, sentence, chat bubble, story paragraph, and exam question, plus a global "SO: On/Off" toggle in the top bar.

FEATURES & TABS (Bottom Navigation Bar):
1. Authentication & Cloud Profile:
   - Clean Sign Up / Log In screen (Email & Password + Quick Guest Start) that saves the user's progress, XP, daily streak, learned words, and exam scores.
2. "Learn" Tab (Daily Lessons A1 to C2):
   - Level selector pills: A1, A2, B1, B2, C1, C2.
   - 5 new daily vocabulary words per level with IPA phonetic transcription, normal speed (1.0x) and slow speed (0.6x) audio pronunciation buttons (using Web Speech API with reliable voice fallback), example sentences, and a "Turjun" button showing exact Somali meaning and explanation.
   - Daily Grammar mini-lesson with interactive sentence practice where AI checks and corrects the user's English sentence with Somali explanation.
3. "Speak" Tab (AI Voice & Conversation Coach):
   - Interactive chat with an AI English Tutor. Includes microphone speech-to-text input, instant text-to-speech audio playback for every AI reply, automatic grammar correction badge on user messages, and a "Turjun" button on every AI response.
   - Topic starters (Daily Routine, Job Interview, Travel, Ordering Food, Free Talk).
4. "Read & Listen" Tab (Stories & Listening):
   - Engaging English short stories graded by level (A1–C2) with full audio read-along player (play/pause, 0.75x/1.0x speed), tap-any-sentence to hear pronunciation, and line-by-line Somali translation toggle.
5. "Exam" Tab (Quizzes & Mistake Review):
   - Interactive multiple-choice and fill-in-the-blank exams covering Vocabulary, Grammar, and Listening comprehension.
   - Detailed score breakdown, mistake explanations in English + Somali, and XP rewards saved to user profile.
6. "Progress" Tab:
   - Daily streak counter, total XP, words mastered, exam history, and an "Install on Phone Screen" guide modal.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://maanab-english-companion.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a8a7bfff-8a43-4493-b5e1-bd28784f7138).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
