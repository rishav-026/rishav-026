# Rishav's square profile

Open the separate Rishav-Curated-Preview.html in a browser to switch themes. All cards are already rendered.

## Publish to rishav-026/rishav-026

1. Back up your existing README.md outside the repository. Copy the extracted files into the root of the profile repository, including .github and .gitignore. Keep the existing .git directory. If you already have a .gitignore, merge the ignore lines. The original portrait file in profile/avatar.jpg and profile/Rishav-Kumar-Resume.pdf will be public.
2. Review the files, then run these commands from that repository.

```sh
git add README.md profile .github/workflows/profile-cards.yml package.json package-lock.json .gitignore SETUP.md
git diff --cached --stat
git commit -m "Build profile from animated contribution squares"
git push
```

3. Check Actions → Profile cards. The first successful run replaces the demo figures. You can also run it manually. The schedule is 02:17 UTC daily. If a write fails, check repository Actions permissions and branch protection. No personal token is needed in the workflow.

## Local development

Use Node.js 22 or newer. Run npm ci, then npm run render and npm run preview. Visit http://127.0.0.1:4194 or open the generated preview.html directly. Stop the server with Ctrl+C. Run render again and restart preview after edits. Edit profile/config.json for the content. The header takes 1–8 letters A–Z. About entries are custom milestones with decorative hashes. Project languages are editable labels. Use paired projects, four quick links, four social links, four highlights and up to sixteen tools. Keep RAGWorks in the project list for the diagram and email last in the social links. For a different portrait adjust the square crop in source pixels and turn off maskCorners.

Local rendering uses the last successful fetch or labeled samples. Run npm run fetch first if you have GITHUB_TOKEN set in your shell. Never commit a token. The cache in profile/data is ignored. The scheduled job only stages README.md and profile/cards.

Commit, PR and issue counts cover the GitHub contributions window. Repository count, received stars and followers are snapshots. Language shares use code bytes from owned public non-forks with smaller languages grouped. The calendar includes contributions visible to the workflow token. A streak counts consecutive nonzero calendar days through the last reported date. The longest streak is within the displayed window. The footer is a visual animation, not a command.

JetBrains Mono is embedded as subsets under the included OFL license. Brand marks come from Simple Icons or inline paths.
