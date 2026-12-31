A LITTLE MORE US — 2027
========================

Files
- index.html: page structure
- styles.css: visual styling
- app.js: interactions and Supabase connection

Important setup notes
1. The Supabase URL and publishable key are configured in app.js.
2. The login uses Supabase email/password authentication.
3. The resolutions insert uses the account-specific RLS policy created in your project.
4. The audio and video elements are placeholders. Add your own recordings later.
5. Upload this folder to a GitHub repository and connect that repository to Cloudflare Pages.

Current limitations
- This is a first working foundation, not the fully illustrated final animation.
- The shared login account is the only account currently authorised by the database policies.
- Do not add a service_role/secret key to these files.
- Voice recording upload and private playback still need to be wired into the page.
- The visual couple is a CSS placeholder until the selected illustration is added.
