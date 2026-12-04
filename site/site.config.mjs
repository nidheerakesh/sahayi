// The one file you edit per project. Everything else reads from here.
// Placeholders are filled by the skill's scripts/init.sh from `git remote`.
const owner = "nidheerakesh";
const repoName = "sahayi";

export default {
  name: "Sahayi",
  tagline: "A smartphone teacher for seniors, in Malayalam and English.",
  description: "Sahayi is an offline-first, installable web app that teaches seniors in Kerala to use an Android phone, one step at a time, in Malayalam and English.",
  owner,
  repoName,
  branch: "main",
  repoUrl: `https://github.com/${owner}/${repoName}`,
  // Project Pages live at https://OWNER.github.io/REPO/. For a custom domain
  // set site to https://docs.example.com and base to "".
  site: `https://${owner}.github.io`,
  base: `/${repoName}`,
  // Shown in the footer. State real constraints (synthetic data, alpha, etc.).
  footnote: "Sahayi is under construction. The app shell exists; lessons are still being written. Malayalam text is awaiting native proofreading.",
  // Markdown rendered in place under /guide (repo-relative globs, "!" excludes).
  // No copies: a doc fixed in the repo is fixed on the site at the next build.
  guide: ["README.md", "CONTENT_GUIDE.md", "CONTRIBUTING.md"],
  guideRoot: "README.md", // becomes /guide/readme; docs/README.md becomes /guide/
};
