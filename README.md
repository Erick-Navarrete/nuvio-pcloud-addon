# Nuvio PCloud Addon

Adds PCloud cloud storage integration to the Nuvio platform.

## Features

- List files and folders in PCloud
- Upload files to PCloud with progress tracking
- Download files from PCloud
- Get file metadata
- OAuth2 authentication with PCloud

## Installation

```bash
# Install dependencies
npm install

# Install PCloud SDK
npm install pcloud-sdk-js
```

## Configuration

1. Obtain a PCloud OAuth access token:
   - Register an application at PCloud developer portal
   - Get OAuth2 credentials (client ID, client secret)
   - Exchange authorization code for access token
   - Or use existing token if already authenticated

2. Set the access token:
   ```bash
   export PCLOUD_ACCESS_TOKEN=your_pcloud_access_token
   ```
   Or add to `.env` file:
   ```
   PCLOUD_ACCESS_TOKEN=your_pcloud_access_token
   ```

3. Configure Nuvio addon settings (see `nuvio-config.json`)

## Usage

### Initialize PCloud Client

```javascript
const { createPCloudClient, listPCloudFiles } = require('./index');

const client = createPCloudClient(process.env.PCLOUD_ACCESS_TOKEN);
```

### List Files

```javascript
// List root folder (0 = root)
const files = await listPCloudFiles(client, 0);
console.log(files);

// List specific folder
const folderFiles = await listPCloudFiles(client, 12345); // folder ID
```

### Upload File

```javascript
const result = await uploadPCloudFile(client, '/local/path/file.txt', 0, {
  onBegin: () => console.log('Starting upload...'),
  onProgress: progress => console.log(`Progress: ${progress.loaded}/${progress.total}`),
  onFinish: metadata => console.log('Upload complete', metadata)
});
```

### Download File

```javascript
await downloadPCloudFile(client, '/remote/path/file.txt', '/local/save/path/file.txt');
```

### Get File Metadata

```javascript
const metadata = await getPCloudFileMetadata(client, '/path/to/file.txt');
console.log(metadata);
```

## OAuth2 Authentication Flow

1. Direct user to: `https://login.pcloud.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&redirect_uri=YOUR_REDIRECT_URI&response_type=code`
2. User authorizes the application
3. PCloud redirects back with authorization code
4. Exchange code for access token at: `POST https://api.pcloud.com/oauth2/token`
   ```json
   {
     "client_id": "YOUR_CLIENT_ID",
     "client_secret": "YOUR_CLIENT_SECRET",
     "code": "AUTHORIZATION_CODE",
     "grant_type": "authorization_code"
   }
   ```

## Project Structure

```
nuvio-pcloud-addon/
├── package.json          # Project dependencies
├── index.js             # Main addon logic
├── nuvio-config.json    # Nuvio addon configuration
├── README.md            # This file
└── .env                # Environment variables (not committed)
```

## Dependencies

- `pcloud-sdk-js`: Official PCloud JavaScript SDK

## License

MIT