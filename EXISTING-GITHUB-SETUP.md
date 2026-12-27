# nuvio-pcloud-addon - Existing GitHub Repository Setup

Using your existing GitHub repository: **https://github.com/Erick-Navarrete**

This guide helps you set up the nuvio-pcloud-addon in your Erick-Navarrete GitHub account for PCloud application registration.

## Current Repository Status

Your GitHub: `https://github.com/Erick-Navarrete`

You'll add the nuvio-pcloud-addon to this account/repository.

## Option 1: Add to Existing Repository

If you have an existing repo at `https://github.com/Erick-Navarrete/<repo-name>`:

### 1. Check Your Repositories

Go to: **https://github.com/Erick-Navarrete?tab=repositories**

See what repositories you already have.

### 2. If You Have an Existing Repo

Say you have `https://github.com/Erick-Navarrete/nuvio-addons`:

```bash
# From C:\Users\El_Capitan\Documents\nuvio-pcloud-addon

# Initialize git (if not already)
git init

# Add all addon files
git add .

# Commit
git commit -m "Initial nuvio-pcloud-addon integration"

# Add remote to your existing repo
git remote add origin https://github.com/Erick-Navarrete/nuvio-addons.git

# Push to your existing repo
git branch -M main
git push -u origin main
```

### 3. If You Need to Create a New Repo

```bash
# From C:\Users\El_Capitan\Documents\nuvio-pcloud-addon

# Create new repo on GitHub:
# Go to https://github.com/new
# Name: nuvio-pcloud-addon (or nuvio-integrations)
# Owner: Erick-Navarrete
# Public/Private: Choose as preferred

# Then push:
git remote add origin https://github.com/Erick-Navarrete/nuvio-pcloud-addon.git
git branch -M main
git push -u origin main
```

## Updated PCloud Application Registration

### Website URL for PCloud

**Use your GitHub repository URL:**

```
https://github.com/Erick-Navarrete/nuvio-pcloud-addon
```

Or if you create a different repo name:

```
https://github.com/Erick-Navarrete/<your-repo-name>
```

### Why This Works for PCloud

✅ **Shows legitimate open source project**  
✅ **Provides source code review**  
✅ **Demonitors active development**  
✅ **Transparency for approval**  

### Updated Registration Form Fields

| Field | Your Value |
|-------|------------|
| **App Name** | Nuvio-Pcloud Application |
| **Application Type** | Open Source Folder Access |
| **Folder Access** | All Folders |
| **Website** | `https://github.com/Erick-Navarrete/nuvio-pcloud-addon` |
| **Expected Users** | 10-50 (initial), 100-500 (projected) |
| **Reason** | "Open source Nuvio addon that integrates PCloud cloud storage with the Nuvio platform. Allows Nuvio users to browse, upload, and download PCloud files. Built with pcloud-sdk-js and OAuth2. Source: https://github.com/Erick-Navarrete/nuvio-pcloud-addon. Write access required for file upload functionality." |
| **Write Access** | **Yes** ✓ (required for uploads) |

### GitHub Repository Checklist

Before submitting PCloud application, ensure your GitHub repo has:

- [ ] **README.md** with project description (✓ Already created)
- [ ] **package.json** with dependencies (✓ Already created)
- [ ] **License** (MIT - already set in package.json)
- [ ] **Source code** for nuvio-pcloud-addon files
- [ ] **No secrets** exposed (no .env committed, PCLOUD_ACCESS_TOKEN in .gitignore)
- [ ] **Clear description** of PCloud integration purpose

### Files in Your Repository

Your nuvio-pcloud-addon contains:

```
nuvio-pcloud-addon/
├── package.json          # MIT licensed, pcloud-sdk-js dependency
├── index.js              # Main addon: list, upload, download, metadata
├── nuvio-config.json     # Nuvio addon configuration
├── README.md             # Documentation with setup instructions
├── GITHUB-SETUP.md       # GitHub setup guide
└── EXISTING-GITHUB-SETUP.md  # This file for existing GitHub repos
```

### .gitignore (Create This)

Create `.gitignore` in `C:\Users\El_Capitan\Documents\nuvio-pcloud-addon\`:

```
node_modules/
.env
*.log
```

### Push Commands Summary

```bash
# Navigate to addon directory
cd /c/Users/El_Capitan/Documents/nuvio-pcloud-addon

# Initialize git
git init

# Stage all files
git add .

# Commit
git commit -m "Initial nuvio-pcloud-addon: PCloud integration for Nuvio platform"

# Add your GitHub remote (replace if needed)
git remote add origin https://github.com/Erick-Navarrete/nuvio-pcloud-addon.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### After GitHub Push

1. **Verify repository**: Visit `https://github.com/Erick-Navarrete/nuvio-pcloud-addon`
2. **Update PCloud app**: Use this URL in website field
3. **Select Write Access: Yes** (for file uploads)
4. **Submit for approval**
5. **Typical approval time**: 1-7 business days

### Security Notes

- ❌ **Do not commit** `.env` files with actual tokens
- ✅ **Do commit** the `.gitignore` that excludes `.env`
- ✅ **Do commit** the addon source code (it's open source)
- ✅ **Do use** environment variables for tokens in production
- ✅ **Don't** expose `client_secret` in client-side code

### Token Management

The `index.js` expects:
```bash
export PCLOUD_ACCESS_TOKEN=your_pcloud_access_token
```

This should be set by Nuvio or users, **not** committed to GitHub.

Your `package.json` already has `"license": "MIT"` and all required files. Once pushed to `https://github.com/Erick-Navarrete/nuvio-pcloud-addon`, you'll have the perfect website URL for PCloud application registration with **Write Access: Yes** properly justified by the file upload functionality.