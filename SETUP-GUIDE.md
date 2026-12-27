# Nuvio PCloud Addon - Setup Guide

## Overview

This guide walks you through setting up the PCloud addon for Nuvio. Follow the steps below to integrate your PCloud storage with the Nuvio platform.

## 📋 Prerequisites

Before you begin, ensure you have:

- [ ] Nuvio account
- [ ] PCloud account (or create one at [pcloud.com](https://www.pcloud.com))
- [ ] Text editor or terminal access
- [ ] Git installed (optional, for cloning the repository)

## 🔐 Step 1: Register PCloud Application

### 1.1 Access PCloud My Apps Portal

Go to: **https://docs.pcloud.com/my_apps**

### 1.2 Create New Application

- Click **"Add new app"** or similar
- **Application name**: `Nuvio-Pcloud-Addon` (or your preferred name)
- **Application type**: Select **Open Source** or appropriate category
- **Redirect URI**: `https://localhost/oauth2_callback` (or any valid URI)
- **Permissions**: Select **All Folders** (recommended for full access)

### 1.3 Note Your Credentials

After creation, you will receive:

- **Client ID**: `your_client_id_here`
- **Client Secret**: `your_client_secret_here`

> ⚠️ **Important**: Keep your Client Secret secure. Do not share it publicly or commit it to version control.

## 🔄 Step 2: OAuth2 Authorization Flow

### 2.1 Authorize the Application

Use the OAuth2 authorization code flow:

```
https://my.pcloud.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&response_type=code&redirect_uri=YOUR_REDIRECT_URI&state=YOUR_STATE
```

### 2.2 Complete Authorization

1. Click the link above (replace `YOUR_CLIENT_ID` and `YOUR_REDIRECT_URI`)
2. Sign in to your PCloud account
3. Grant permission for the application to access your files
4. You'll be redirected to your `redirect_uri` with a `code` parameter

### 2.3 Exchange Code for Token

Post the authorization code to obtain an access token:

```
POST https://api.pcloud.com/oauth2_token
```

**Parameters:**
- `client_id`: Your PCloud Client ID
- `client_secret`: Your PCloud Client Secret
- `code`: Authorization code from step 2.2
- `grant_type`: `authorization_code`

**Response:**
```json
{
  "result": 0,
  "access_token": "your_access_token_here",
  "token_type": "bearer",
  "uid": 123456
}
```

## ⚙️ Step 3: Configure Nuvio Addon

### 3.1 Install the Addon

```bash
# Clone the repository
git clone https://github.com/Erick-Navarrete/nuvio-pcloud-addon.git

# Navigate to the addon directory
cd nuvio-pcloud-addon

# Install dependencies
npm install
```

### 3.2 Set Up Access Token

You have two options:

#### Option A: Environment Variable (Recommended)

```bash
export PCLOUD_ACCESS_TOKEN=your_pcloud_access_token
```

Or add to your `.env` file:
```
PCLOUD_ACCESS_TOKEN=your_pcloud_access_token
```

#### Option B: Direct Configuration

Add to `nuvio-config.json`:
```json
{
  "authentication": {
    "type": "oauth2",
    "accessToken": "your_pcloud_access_token"
  }
}
```

### 3.3 Test the Integration

```bash
# Start the addon
npm start

# Or run the main script
node index.js
```

## 📁 Step 4: Usage

### 4.1 Basic Operations

```javascript
const { createPCloudClient, listPCloudFiles, uploadPCloudFile } = require('./index');

// Initialize client
const client = createPCloudClient(process.env.PCLOUD_ACCESS_TOKEN);

// List files in root folder
listPCloudFiles(client, 0).then(files => {
  console.log('Root folder files:', files);
});

// Upload a file
uploadPCloudFile(client, '/local/path/file.txt', 0, {
  onBegin: () => console.log('Upload started'),
  onProgress: progress => console.log(`Progress: ${progress.loaded}/${progress.total}`),
  onFinish: metadata => console.log('Upload finished', metadata)
});
```

### 4.2 Available Functions

| Function | Description |
|----------|-------------|
| `createPCloudClient(accessToken)` | Initialize PCloud client |
| `listPCloudFiles(client, folderId)` | List files/folders (0 = root) |
| `uploadPCloudFile(client, filePath, folderId, options)` | Upload file with progress callbacks |
| `downloadPCloudFile(client, remotePath, localPath)` | Download file from PCloud |
| `getPCloudFileMetadata(client, filePath)` | Get file metadata |

## 🛠️ Troubleshooting

### Common Issues

| Problem | Solution |
|---------|----------|
| `Invalid access token` | Regenerate token via OAuth2 flow |
| `Permission denied` | Ensure "All Folders" access was granted in app registration |
| `EOF` errors | Check that `PCLOUD_ACCESS_TOKEN` is set correctly |
| Upload/download fails | Verify network connectivity and PCloud API status |

### Getting Help

- 📄 **Documentation**: See `README.md` in the repository
- 🐛 **Issues**: Report at GitHub Issues
- 💬 **Support**: Check Nuvio community forums

## 📦 Repository Structure

```
nuvio-pcloud-addon/
├── package.json          # Project dependencies (MIT licensed)
├── index.js             # Main addon logic
├── nuvio-config.json    # Nuvio configuration
├── setup-wizard.html    # Interactive setup wizard
├── SETUP-GUIDE.md       # This guide
├── README.md            # Project documentation
└── .gitignore           # Excludes node_modules, .env
```

## 🔒 Security Best Practices

- ✅ **Do**: Use environment variables for tokens
- ✅ **Do**: Keep Client Secret secure
- ✅ **Do**: Use "All Folders" access for full functionality
- ❌ **Don't**: Commit tokens to GitHub
- ❌ **Don't**: Share your Client Secret publicly
- ❌ **Don't**: Use tokens from untrusted sources

## 🆕 Need Help?

If you encounter issues:

1. Check the `README.md` for common solutions
2. Verify your PCloud application has correct permissions
3. Ensure `PCLOUD_ACCESS_TOKEN` is set correctly
4. Open an issue at the GitHub repository

---

*Last updated: December 2026*