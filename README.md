# pCloud 5.2 Addon for Stremio/Nuvio

## Overview

This is a **v5.2 Engine** pCloud addon for Stremio (also works with Nuvio), providing direct playback from pCloud storage with smart caching, automatic quality/resolution detection, and full metadata support.

**Based on the Google Drive v5.2 Engine pattern, adapted for pCloud API.**

## ✨ Features (v5.2 Engine)

- **Direct Playback**: Streams directly from pCloud (faster, no Worker bandwidth limits)
- **Smarter Caching & Retries**: Handles rate limits and network drops gracefully
- **Increased Limits**: Fetches up to 1000 files for better catalog coverage
- **Token Deduplication**: Prevents concurrent token refresh errors
- **Smart Sorting**: Automatic sorting by resolution, quality, and file size
- **HDR Tag Intelligent Handling**: HDR10+ tags properly filter out HDR10/HDR
- **Comprehensive Quality Detection**: Regex-based quality/resolution/encode detection
- **Language & Audio Tag Detection**: Multi audio, dual audio, and language detection
- **Visual Tag Detection**: HDR10+, HDR10, HDR, DV, IMAX, and more

## 📦 Installation

### 1. Prerequisites

- Stremio or Nuvio installed
- pCloud account (free or premium)
- pCloud OAuth2 credentials (Client ID + Refresh Token)

### 2. Register pCloud Application

Go to: **https://docs.pcloud.com/my_apps**

1. Click **"Add new app"**
2. **Application name**: `pCloud 5.2 Addon`
3. **Application type**: Open Source or Individual
4. **Redirect URI**: `https://localhost/oauth2_callback` (or any valid URI)
5. **Permissions**: Select **All Folders** (recommended)
6. Note your **Client ID**, **Client Secret**, and obtain a **Refresh Token**

### 3. Configure the Addon

Edit the `CONFIG` object in `worker.js` with your credentials:

```javascript
const CONFIG = {
  addonName: "pCloud 5.2",
  // ... other settings
  clientId: "YOUR_CLIENT_ID_HERE",
  clientSecret: "YOUR_CLIENT_SECRET_HERE",
  refreshToken: "YOUR_REFRESH_TOKEN_HERE"
};
```

### 4. Deploy to Stremio/Nuvio

```bash
# Or simply upload the worker.js to your Stremio/Nuvio deployment
# The manifest.json should be at the root of your addon
```

## 🔐 OAuth2 Authentication Flow

### Step 1: Authorize

Redirect user to:
```
https://my.pcloud.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&response_type=code&redirect_uri=YOUR_REDIRECT_URI&state=YOUR_STATE
```

### Step 2: Get Authorization Code

After user grants permission, they'll be redirected to your `redirect_uri` with a `code` parameter.

### Step 3: Exchange for Refresh Token

```
POST https://api.pcloud.com/oauth2_token
```

**Parameters:**
- `client_id`: Your pCloud Client ID
- `client_secret`: Your pCloud Client Secret
- `code`: Authorization code from Step 2
- `grant_type`: `authorization_code`

**Response:**
```json
{
  "result": 0,
  "access_token": "your_access_token",
  "token_type": "bearer",
  "expires_in": 2592000, // 30 days in seconds
  "refresh_token": "your_refresh_token",
  "uid": 123456
}
```

⚠️ **Important**: Save the `refresh_token` - this is what you'll put in `CONFIG.refreshToken`. Access tokens expire, but refresh tokens are long-lived.

## 📁 Configuration (`CONFIG` Object)

| Setting | Description | Default |
|---------|-------------|---------|
| `addonName` | Display name | `"pCloud 5.2"` |
| `resolutions` | Supported resolutions array | `["2160p","1080p","720p","480p","Unknown"]` |
| `qualities` | Quality regex patterns | Full list (BluRay REMUX, BluRay, WEB-DL, etc.) |
| `visualTags` | Visual HDR/DV/IMAX tags array | `["HDR10+","HDR10","HDR","DV","IMAX","AI"]` |
| `sortBy` | Catalog sort order | `["resolution","visualTag","size","quality"]` |
| `proxiedPlayback` | Use worker as proxy? | `false` (recommended: false) |
| `strictTitleCheck` | Strict title matching? | `false` |
| `maxFilesToFetch` | Max files per catalog fetch | `1000` |
| `folderIds` | pCloud folder IDs to limit search | `[]` |
| `prioritiseLanguage` | Preferred language filter | `null` |
| `tmdbApiKey` | TMDB API key (optional) | - |
| `clientId` | pCloud OAuth2 Client ID | - |
| `clientSecret` | pCloud OAuth2 Client Secret | - |
| `refreshToken` | pCloud OAuth2 Refresh Token | - |

## 📊 How It Works

### Catalog Generation

1. Worker fetches files from pCloud API using OAuth2 token
2. Files are parsed using `parseFile()` which detects:
   - Resolution (2160p, 1080p, 720p, 480p)
   - Quality (BluRay REMUX, BluRay, WEB-DL, etc.)
   - Visual tags (HDR10+, HDR10, HDR, DV, IMAX)
   - Audio tags (Atmos, TrueHD, DTS-HD MA, etc.)
   - Languages (English, Hindi, Spanish, French, etc.)
   - Encodes (HEVC x265, AVC x264, AV1)
3. Files are sorted by `sortStreams()` using rank system
4. Catalog is cached for 5 minutes (CATALOG_CACHE_TTL)
5. Streams are cached for 15 minutes (STREAM_CACHE_TTL)

### Direct Playback (proxiedPlayback: false)

- Worker fetches file directly from pCloud API
- Player receives the `Authorization: Bearer <token>` header
- Player streams straight from pCloud (no bandwidth through worker)
- Token is refreshed automatically when expired

### Proxy Mode (proxiedPlayback: true)

- All traffic goes through the worker
- Useful if player doesn't support direct OAuth2 headers
- Increases worker bandwidth usage

## 📁 Repository Structure

```
nuvio-pcloud-addon/
├── worker.js          # Main Stremio/Nuvio worker (v5.2 Engine)
├── manifest.json      # Addon manifest
├── README.md          # This documentation
├── setup-wizard.html  # Interactive setup wizard
├── SETUP-GUIDE.md     # Step-by-step setup guide
├── package.json       # Project dependencies
└── .gitignore         # Excludes node_modules, .env
```

## 🛠️ Usage

### Stremio/Nuvio Addon Installation

1. Load the addon in Stremio/Nuvio using the manifest URL or by uploading the files
2. The addon will appear as "pCloud 5.2" in your video addons
3. Browse recently added movies/series or search your pCloud

### Manual Configuration

If auto-configuration doesn't work, ensure:

- `CONFIG.clientId` and `CONFIG.refreshToken` are set correctly
- pCloud application has "All Folders" permission
- Worker has network access to `api.pcloud.com` and `download.pcloud.com`
- `PCLOUD_ACCESS_TOKEN` environment variable is set (optional fallback)

## 📈 Quality & Resolution Detection

The addon automatically detects file qualities using regex patterns:

### Resolutions Detected:
- `2160p` / `4K` / `UHD`
- `1080p` / `FHD`
- `720p` / `HD`
- `480p` / `SD`

### Qualities Detected:
- `BluRay REMUX`
- `BluRay`
- `WEB-DL`
- `WEBRip`
- `HDRip`
- `HC HD-Rip`
- `DVDRip`
- `HDTV`
- `CAM`
- `Unknown`

### Visual Tags Detected:
- `HDR10+` / `HDR10` / `HDR` / `DV` / `IMAX` / `AI`

### Audio Languages Detected:
- `English`, `Hindi`, `Spanish`, `French`, `German`, `Russian`, `Chinese`, `Korean`, and more

### Encodes Detected:
- `HEVC (x265)` / `AVC (x264)` / `AV1`

## ⚠️ Rate Limiting & Errors

The worker implements retry logic:

- **Max retries**: 2 attempts
- **Backoff delay**: `1s * 2^attempt` (1s, 2s)
- **429/5xx retry**: Always retry
- **403 retry**: If response contains "quota", "rate limit", or "ratelimit"
- **Token refresh on 401**: Refresh token once and retry playback

### Common Error Messages:

| Error | Meaning | Solution |
|-------|---------|----------|
| `⚠️ Google Drive rate limited` | API rate limit exceeded | Wait a moment, retry later |
| `⚠️ pCloud rate limited` | Same for pCloud | Same solution |
| `Invalid access token` | Token expired | Refresh OAuth2 token |
| `Quota exceeded` | Daily/ hourly quota reached | Wait for quota reset |

## 🔧 Troubleshooting

### Addon Not Showing in Stremio/Nuvio

1. Ensure `manifest.json` is at the root
2. Check worker.js is accessible via HTTP
3. Verify manifest JSON is valid

### No Files Showing in Catalog

1. Check `CONFIG.folderIds` - set to your pCloud folder IDs or leave `[]` for root
2. Verify OAuth2 credentials are valid
3. Ensure pCloud app has "All Folders" permission
4. Check `PCLOUD_ACCESS_TOKEN` environment variable

### Playback Fails

1. Verify `proxiedPlayback` setting (false recommended)
2. Check token validity in worker console
3. Ensure pCloud API is accessible from your deployment region
4. Check `download.pcloud.com` accessibility

### HDR Tags Not Displaying Correctly

- The addon intelligently filters: if `HDR10+` is detected, `HDR` and `HDR10` are removed from the list
- This prevents duplicate tag display

## 🔒 Security & Best Practices

### ✅ Do:

- Use `proxiedPlayback: false` for direct pCloud streaming
- Keep `refreshToken` secure - don't commit to public repos
- Set `maxFilesToFetch` appropriately for your usage
- Use environment variables for sensitive credentials
- Test with a small folder first before full library

### ❌ Don't:

- Commit `clientSecret` to GitHub or public repos
- Set `proxiedPlayback: true` unless necessary (saves bandwidth)
- Use `maxFilesToFetch: 1000` if you have millions of files (start lower)
- Ignore rate limit errors (implement retry logic as shown)

## 🆘 Need Help?

1. Check the `setup-wizard.html` for interactive guidance
2. Review `SETUP-GUIDE.md` for step-by-step instructions
3. Open an issue at the GitHub repository
4. Verify your pCloud application permissions
5. Ensure network access to pCloud API endpoints

## 📜 License

MIT License - see LICENSE file in the repository.

---

*Last updated: December 2026*
*Engine: v5.2 - Direct Playback & Smart Caching*