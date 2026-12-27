# GitHub Repository Setup for nuvio-pcloud-addon

This guide helps you set up a GitHub repository for the nuvio-pcloud-addon so you can provide a website URL for PCloud application registration.

## Repository Creation Steps

### 1. **Create GitHub Repository**

Go to: **https://github.com/new**

**Repository settings:**
- **Repository name**: `nuvio-pcloud-addon` (or your preferred name)
- **Repository description**: "Nuvio addon for PCloud cloud storage integration"
- **Visibility**: 
  - `Public` ✓ (recommended for open source)
  - `Private` (if you prefer private, note PCloud may prefer public for verification)
- **Initialize with**: 
  - `.gitignore`: None (or add Node.js if you want)
  - **License**: MIT (matches your package.json)
  - **README**: Add README (we already have one)

### 2. **Push Existing Files**

If you already have the addon files locally:

```bash
# Create a new repository on GitHub, then:
cd /c/Users/El_Capitan/Documents/nuvio-pcloud-addon

# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial nuvio-pcloud-addon commit"

# Add remote (replace with your GitHub repo URL)
git remote add origin https://github.com/yourusername/nuvio-pcloud-addon.git

# Push to GitHub
git branch -M main
git push -u origin main
```

### 3. **Repository Structure**

Your GitHub repo should contain:

```
nuvio-pcloud-addon/
├── package.json          # Project dependencies (already created)
├── index.js             # Main addon logic (already created)
├── nuvio-config.json    # Nuvio configuration (already created)
├── README.md            # Documentation (already created)
├── .gitignore           # Should exclude node_modules/
└── .env                # Environment variables (gitignored, not committed)
```

**.gitignore content**:
```
node_modules/
.env
*.log
```

### 4. **Website URL for PCloud Registration**

Once published, your website URL will be:

```
https://github.com/yourusername/nuvio-pcloud-addon
```

Or if you add a `docs/` folder and enable GitHub Pages:
```
https://yourusername.github.io/nuvio-pcloud-addon/
```

### 5. **Write Access: YES - Required**

For PCloud application registration, answer **YES** to write access because:

**Why write access is needed:**
- **File uploads**: The addon uploads files from Nuvio to PCloud
- **PCloud API**: The `client.upload()` method in pcloud-sdk-write access
- **User expectations**: Users expect to be able to save/upload files to PCloud, not just view

**What write access covers:**
- ✅ Upload files to PCloud folders
- ✅ Create folders in PCloud
- ✅ Modify file metadata
- ❌ Not: Delete files (may be separate permission)
- ❌ Not: API key sharing or credential theft

**PCloud Application Registration - Write Access Section:**

When registering your "Nuvio-Pcloud Application", you'll see:
- **Write access**: `Yes` ✓ (select this)
- **Read access**: `Yes` (default, pre-selected)
- **Folders**: `All folders` (as we discussed)

**Reason for write access:**
> "The Nuvio-Pcloud addon enables Nuvio users to upload files from the Nuvio platform to their PCloud storage, download files from PCloud to Nuvio, and browse PCloud file collections. Write access is required for the file upload functionality integral to this integration."

### 6. **Additional Repository Setup**

**Add these to your README.md** (update the existing one):

```markdown
## Repository Badges

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js Version](https://img.shields.io/badge/node.js-14+-green.svg)](https://nodejs.org/)
[![PCloud SDK](https://img.shields.io/badge/pcloud-sdk-js-1.0.0-blue.svg)](https://github.com/pCloud/pcloud-sdk-js)

## Quick Start

```bash
# Clone the repository
git clone https://github.com/yourusername/nuvio-pcloud-addon.git

# Install dependencies
cd nuvio-pcloud-addon
npm install

# Set up environment
export PCLOUD_ACCESS_TOKEN=your_pcloud_access_token

# Run the addon
node index.js
```
```

### 7. **Next Steps After GitHub Setup**

1. **Wait for GitHub Pages** (if enabling):
   - Go to Settings → Pages → Source branch (main/docsroot)
   - Wait a few minutes for the site to build

2. **Update PCloud Application**:
   - Use your GitHub URL: `https://github.com/yourusername/nuvio-pcloud-addon`
   - Select **Write Access: Yes**
   - Fill in the Reason field (as previously discussed)
   - Submit for approval

3. **Test the Full Flow**:
   - Once PCloud approves your app
   - Get `client_id` and `client_secret`
   - Configure nuvio-pcloud-addon with these credentials
   - Users complete OAuth2 flow
   - Integration works within Nuvio

## Summary

| Action | Status |
|--------|--------|
| ✅ Create GitHub repo | Do this now |
| ✅ Push nuvio-pcloud-addon files | Required |
| ✅ Set repository to Public | Recommended for open source |
| ✅ Set Write Access to YES | Required for PCloud approval |
| ✅ Provide GitHub URL in PCloud app | Website field |
| ✅ Wait for PCloud approval | 1-7 business days typical |

Once your GitHub repository is live, you'll have the website URL needed for the PCloud application registration, and you can indicate **Write Access: Yes** with confidence that it's appropriate for the file upload functionality of your Nuvio-PCloud addon.