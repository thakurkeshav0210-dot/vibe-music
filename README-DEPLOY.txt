# Vibe Music — Netlify backend version

This version removes the API-key box from the website. Song searches go through a Netlify Function, which reads the YouTube API key from a server-side environment variable. The YouTube player remains embedded in the page.

## Deploy on Netlify

**Important:** This project includes a serverless function. A plain static drag-and-drop upload is not enough to deploy the function. Deploy the project through a Git repository or Netlify CLI.

### Option A — GitHub + Netlify (recommended)
1. Create a new GitHub repository and upload the contents of this ZIP (keep `index.html`, `netlify.toml`, and the `netlify` folder at the repository root).
2. In Netlify, choose **Add new site → Import an existing project** and connect that repository.
3. Build settings:
   - Build command: leave blank
   - Publish directory: `.`
   - Functions directory: `netlify/functions` (also configured in `netlify.toml`)
4. Deploy the site.

### Add the secret API key
1. Open **Netlify → your site → Site configuration → Environment variables**.
2. Add a variable:
   - Key: `YOUTUBE_API_KEY`
   - Value: your YouTube Data API v3 key
3. Save it, then trigger a fresh deploy (or redeploy) so the function receives the variable.

Do not put the key in `index.html`, GitHub, or any public file. Restrict the Google API key to **YouTube Data API v3** in Google Cloud Console. Since the key is now used server-side, do not add browser referrer restrictions to it; use API restrictions and monitor quota.

## Notes
- Search results are filtered to videos marked embeddable/syndicated by YouTube. This reduces playback failures but cannot guarantee every video will play; rights holders can change availability.
- Playback uses YouTube's official embedded player. Some videos may still show an unavailable message because of YouTube restrictions.
- This package does not contain an API key. The site owner must add their own key as the Netlify environment variable above.
