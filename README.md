# MealQuest

A simplified, gamified personal meal planner & nutrition tracker inspired by Lifesum — designed to be hosted for free on **GitHub Pages** and synced across your devices via a private **GitHub Gist**.

## Features
- **Today Dashboard**: Lifesum-style calorie ring, Protein/Carbs/Fat macro bars, and one-tap meal check-off (`+15 XP` per meal, `+25 XP` full-day bonus).
- **Calendar & Repeating Plans**: Schedule individual meals or full-day templates (`Once`, `Daily`, `Weekly`, or `Custom Weekdays`) **until a chosen end date**. Edit/remove a single day or all future occurrences.
- **My Meals & Day Plans**: Reusable personal food library and full-day meal templates.
- **Gamification & Custom Achievements**: Levels, XP, streaks, built-in badges, and custom achievements (auto-tracked or manual check-off).
- **GitHub Gist Sync**: Sync your data across phone and computer using a private GitHub Gist — no external database required.

## Hosting on GitHub Pages
1. Create a new GitHub repository and push this project to `main`:
   ```bash
   git init
   git add .
   git commit -m "Initial MealQuest app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. On GitHub, go to **Settings → Pages → Build and deployment → Source** and select **GitHub Actions**.
3. The included `.github/workflows/deploy.yml` will automatically build and publish your site!

## Cross-Device Sync Setup
1. On GitHub, go to **Settings → Developer settings → Personal access tokens → Tokens (classic)** and generate a token with only the **`gist`** scope.
2. Open **Settings → GitHub Gist Sync** in MealQuest, paste your token, and click **Create New Gist**.
3. On your other device, paste the same token and Gist ID and click **Smart Sync**.
