# nuvio-pcloud-addon

pCloud addon for Nuvio and Stremio.

## Quick Install

1. **Clone the repo**
   ```bash
   git clone https://github.com/Erick-Navarrete/nuvio-pcloud-addon.git
   cd nuvio-pcloud-addon
   ```

2. **Run the setup wizard**
   Open `setup-wizard.html` in your browser:
   - Or run: `python -m http.server 8000` and visit `http://localhost:8000/setup-wizard.html`

3. **Follow the 4-step wizard**
   - **Step 1**: Welcome screen
   - **Step 2**: Generate pCloud Client ID & Client Secret
   - **Step 3**: Exchange authorization code for access token
   - **Step 4**: Finish - get your `PCLOUD_ACCESS_TOKEN` environment variable

4. **Configure Nuvio/Stremio**
   - Set `PCLOUD_ACCESS_TOKEN` in your environment
   - Or add to `.env`: `PCLOUD_ACCESS_TOKEN=your_token_here`
   - Deploy the addon to Nuvio or Stremio

## 📦 What's Included

| File | Purpose |
|------|---------|
| `worker.js` | pCloud v5.2 Engine worker for Stremio/Nuvio |
| `manifest.json` | Addon manifest for Stremio/Nuvio |
| `setup-wizard.html` | Interactive 4-step setup wizard |
| `SETUP-GUIDE.md` | Detailed step-by-step guide |
| `package.json` | Project dependencies |

## 🔧 pCloud Setup

1. Register at: **https://docs.pcloud.com/my_apps**
2. Get your **Client ID** and **Client Secret**
3. Complete OAuth2 authorization flow
4. Get your **Refresh Token**
5. Use the wizard to generate credentials

## 🚀 Quick Start

```bash
# 1. Install
git clone https://github.com/Erick-Navarrete/nuvio-pcloud-addon.git
cd nuvio-pcloud-addon

# 2. Run wizard
# Open setup-wizard.html in browser

# 3. Get token
# Follow 4 steps → Set PCLOUD_ACCESS_TOKEN

# 4. Use
export PCLOUD_ACCESS_TOKEN=your_token_here
node index.js
```

## 📁 Repository

`https://github.com/Erick-Navarrete/nuvio-pcloud-addon`

## 📄 License

MIT