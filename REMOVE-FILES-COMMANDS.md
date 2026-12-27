# Remove Personal Files from GitHub - Commands

## Run These Commands in PowerShell

Open **PowerShell** and run these commands **one at a time**:

### Step 1: Remove Files from Git Tracking (keep local copies)
```powershell
cd C:\Users\El_Capitan\Documents\nuvio-pcloud-addon
git rm --cached EXISTING-GITHUB-SETUP.md GITHUB-SETUP.md
```

### Step 2: Commit the Removal
```powershell
git commit -m "Remove personal setup files from open source addon"
```

### Step 2.5: Pull remote changes (if needed)
```powershell
git pull --rebase origin main
```

### Step 3: Push to GitHub
```powershell
git push -u origin main
```

## What This Does

| Action | Result |
|--------|--------|
| `git rm --cached` | Removes files from GitHub repo **but keeps them on your computer** |
| `git commit` | Commits the deletion to your local git history |
| `git push` | Pushes to GitHub, removing files from the remote repository |

## ✅ **Files That Will Remain on Your Computer**

These files will still exist locally at:
`C:\Users\El_Capitan\Documents\nuvio-pcloud-addon\`
- `EXISTING-GITHUB-SETUP.md` - Your personal setup guide
- `GITHUB-SETUP.md` - Personal GitHub instructions

You can edit, keep, or delete these locally as you wish.

## ❌ **Files That Will Be Removed from GitHub**

After the push completes, `https://github.com/Erick-Navarrete/nuvio-pcloud-addon` will **no longer contain**:
- `EXISTING-GITHUB-SETUP.md` (account-specific content)
- `GITHUB-SETUP.md` (personal instructions)

## ✅ **Files That Will Remain on GitHub**

Your repository will contain only open-source appropriate files:
- `package.json` - MIT licensed, pcloud-sdk-js dependency
- `index.js` - Main addon functionality
- `nuvio-config.json` - Nuvio configuration
- `README.md` - Project documentation
- `setup-wizard.html` - Interactive setup wizard
- `SETUP-GUIDE.md` - Comprehensive setup guide (generic)
- `LICENSE` - MIT license
- `.gitignore` - Excludes node_modules, .env

## 🌐 **PCloud App Registration Still Ready**

Your GitHub URL remains:
```
https://github.com/Erick-Navarrete/nuvio-pcloud-addon
```

Safe to use for PCloud application registration with:
- **Write Access**: Yes
- **Folder Access**: All Folders
- **Application Type**: Open Source Folder Access

## 📋 **Command Sequence**

Run these **three blocks** in your PowerShell terminal, one at a time:

```powershell
# Block 1: Remove from git tracking
git rm --cached EXISTING-GITHUB-SETUP.md GITHUB-SETUP.md

# Block 2: Commit the removal
git commit -m "Remove personal setup files from open source addon"

# Block 3: Pull and push
git pull --rebase origin main
git push -u origin main
```

## 🔄 **If You Want to Delete Locally Too**

If you also want to delete the files from your computer (not just from GitHub), run instead:

```powershell
# Delete local files AND remove from git
rm EXISTING-GITHUB-SETUP.md GITHUB-SETUP.md
git rm EXISTING-GITHUB-SETUP.md GITHUB-SETUP.md
git commit -m "Remove personal setup files"
git push -u origin main
```

---

**After completion**, your GitHub repository will be clean of personal content and ready for PCloud application registration!