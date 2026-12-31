A LITTLE MORE US — 2027
STAGE 1 VISUAL UPDATE

This package is based on the supplied GitHub-ready project ZIP. It keeps the existing
login/authentication flow, Supabase client settings, resolutions insert, screen IDs,
navigation buttons, and interactions unchanged.

WHAT CHANGED
- Added a cinematic night-sky couple illustration to the intro screen.
- Added a subtle slow camera drift on the scene, with a reduced-motion fallback.
- Kept the existing intro copy, reveal button, and screen navigation.
- Added generated character turnaround art under public/assets for future scene work.

ASSETS
- public/assets/night-sky-couple-scene.jpg — generated scene artwork.
- public/assets/couple-character-turnaround.png — generated character reference sheet.
The original personal photos are not included in the public website package.

DEPLOYMENT
Upload/commit the contents of this package to the existing GitHub repository:
- Replace the repository's public/ folder with this package's public/ folder.
- Keep wrangler.jsonc at the repository root.
- Do not move public files to the repository root.

TESTING NOTE
The source structure and JavaScript hooks were preserved and checked. This package has
not been authenticated against your live Supabase account or deployed to Cloudflare here.
After deployment, test login, reveal, fireworks, garden notes, cake, promise saving,
and the final screen on your phone.
