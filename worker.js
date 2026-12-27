// 🚀 Nuvio pCloud Setup Wizard
// Quick setup with automatic folder detection and one-click Stremio installation. (Engine v5.2)

// 1 Credentials
// 2 Generate Code
// 3 Branding & Publish
// 4 Deploy & Install

// ✨ What's New in v5.2 Engine:
// Direct Playback: Streams directly from pCloud (faster, no Worker bandwidth limits).
// Smarter Caching & Retries: Handles rate limits and network drops gracefully.
// Increased Limits: Fetches up to 1000 files for better catalog coverage.
// Token Deduplication: Prevents concurrent token refresh errors.
// Credentials and selected folders have been injected automatically into the worker script:

// Your Addon Code:
const CONFIG = {
addonName: "pCloud 5.2",
resolutions: ["2160p", "1080p", "720p", "480p", "Unknown"],
qualities: [
"BluRay REMUX", "BluRay", "WEB-DL", "WEBRip", "HDRip",
"HC HD-Rip", "DVDRip", "HDTV", "CAM", "Unknown"
],
visualTags: ["HDR10+", "HDR10", "HDR", "DV", "IMAX", "AI"],
sortBy: ["resolution", "visualTag", "size", "quality"],
showAudioFiles: false,
considerHdrTagsAsEqual: true,
prioritiseLanguage: null, // e.g. "English" or "Hindi"
proxiedPlayback: false, // false = player streams straight from pCloud (no Worker in between). Set true to go back to the proxy.
strictTitleCheck: false,
maxFilesToFetch: 1000,
folderIds: [],
clientId: "CLIENT_ID_PLACEHOLDER",
clientSecret: "CLIENT_SECRET_PLACEHOLDER",
refreshToken: "REFRESH_TOKEN_PLACEHOLDER"
};
// --- In-Memory Caching ---
const streamCache = new Map();
const catalogCache = new Map();
const STREAM_CACHE_TTL = 15 * 60 * 1000;
const CATALOG_CACHE_TTL = 5 * 60 * 1000;
// --- Token Management ---
let cachedAccessToken = null;
let tokenExpiryTime = 0;
let tokenPromise = null; // dedupes concurrent refreshes
const HEADERS = {
"Content-Type": "application/json",
"Access-Control-Allow-Origin": "*",
"Access-Control-Allow-Methods": "GET,HEAD,POST,OPTIONS",
"Access-Control-Max-Age": "86400",
"Access-Control-Allow-Headers": "Content-Type, Range, Authorization",
};
const API = {
PCLOUD_ROOT: "0",
PCLOUD_LIST: "https://api.pcloud.com/listfolder",
PCLOUD_FILEINFO: "https://api.pcloud.com/getfileinfo",
PCLOUD_UPLOAD: "https://upload.pcloud.com",
PCLOUD_DOWNLOAD: "https://download.pcloud.com",
PCLOUD_OAUTH2_TOKEN: "https://api.pcloud.com/oauth2_token",
PCLOUD_AUTHORIZE: "https://my.pcloud.com/oauth2/authorize",
CINEMETA: "https://v3-cinemeta.strem.io/meta/{type}/{id}.json",
TMDB_FIND: "https://api.themoviedb.org/3/find/{id}?api_key={apiKey}&external_source=imdb_id",
IMDB_SUGGEST: "https://v3.sg.media-imdb.com/suggestion/a/{id}.json",
};
const FILE_FIELDS = "id,name,size,videoMediaMetadata,mimeType,fileExtension,thumbnailLink,createdTime";
const MIME_BY_EXT = {
mkv: "video/x-matroska",
mp4: "video/mp4",
m4v: "video/mp4",
mov: "video/quicktime",
avi: "video/x-msvideo",
webm: "video/webm",
ts: "video/mp2t",
wmv: "video/x-ms-wmv",
};
const REGEX = {
stream: /\/stream\/(movie|series|anime)\/([a-zA-Z0-9%:\-_]+)\.json/,
catalog: /\/catalog\/(movie|series)\/([a-zA-Z0-9%:\-_]+)(\/search=(.+))?\.json/,
meta: /\/meta\/(movie|series)\/([a-zA-Z0-9%:\-_]+)\.json/,
playback: /\/playback\/([a-zA-Z0-9%:\-_]+)\/(.+)/,
resolutions: {
"2160p": /(?<![^ [(_\-.])(4k|2160p|uhd)(?=[ \)\]_.-]|$)/i,
"1080p": /(?<![^ [(_\-.])(1080p|fhd)(?=[ \)\]_.-]|$)/i,
"720p": /(?<![^ [(_\-.])(720p|hd)(?=[ \)\]_.-]|$)/i,
"480p": /(?<![^ [(_\-.])(480p|sd)(?=[ \)\]_.-]|$)/i,
},
qualities: {
"BluRay REMUX": /(?<![^ [(_\-.])((blu[ .\-_]?ray|bd|br|b|uhd)[ .\-_]?remux)(?=[ \)\]_.-]|$)/i,
"BluRay": /(?<![^ [(_\-.])(blu[ .\-_]?ray|((bd|br|b|uhd)[ .\-_]?(rip|r)?))(?![ .\-_]?remux)(?=[ \)\]_.-]|$)/i,
"WEB-DL": /(?<![^ [(_\-.])(web[ .\-_]?(dl)?)(?![ .\-_]?DLRip)(?=[ \)\]_.-]|$)/i,
"WEBRip": /(?<![^ [(_\-.])(web[ .\-_]?rip)(?=[ \)\]_.-]|$)/i,
"HDRip": /(?<![^ [(_\-.])(hd[ .\-_]?rip|web[ .\-_]?dl[ .\-_]?rip)(?=[ \)\]_.-]|$)/i,
"HC HD-Rip": /(?<![^ [(_\-.])(hc|hd[ .\-_]?rip)(?=[ \)\]_.-]|$)/i,
"DVDRip": /(?<![^ [(_\-.])(dvd[ .\-_]?(rip|mux|r|full|5|9))(?=[ \)\]_.-]|$)/i,
"HDTV": /(?<![^ [(_\-.])((hd|pd)tv|tv[ .\-_]?rip|hdtv[ .\-_]?rip|dsr(ip)?|sat[ .\-_]?rip)(?=[ \)\]_.-]|$)/i,
},
visualTags: {
"HDR10+": /(?<![^ [(_\-.])(hdr[ .\-_]?(10|ten)[ .\-_]?([+]|plus))(?=[ \)\]_.-]|$)/i,
"HDR10": /(?<![^ [(_\-.])(hdr10)(?![+])(?=[ \)\]_.-]|$)/i,
"HDR": /(?<![^ [(_\-.])(hdr)(?!(10|ten|\+))(?=[ \)\]_.-]|$)/i,
"DV": /(?<![^ [(_\-.])(dolby[ .\-_]?vision|dv)(?=[ \)\]_.-]|$)/i,
"IMAX": /(?<![^ [(_\-.])(imax)(?=[ \)\]_.-]|$)/i,
},
audioTags: {
"Atmos": /(?<![^ [(_\-.])(atmos)(?=[ \)\]_.-]|$)/i,
"TrueHD": /(?<![^ [(_\-.])(true[ .\-_]?hd)(?=[ \)\]_.-]|$)/i,
"DTS-HD MA": /(?<![^ [(_\-.])(dts[ .\-_]?hd[ .\-_]?ma)(?=[ \)\]_.-]|$)/i,
"DTS-HD": /(?<![^ [(_\-.])(dts[ .\-_]?hd)(?![ .\-_]?ma)(?=[ \)\]_.-]|$)/i,
"DD+": /(?<![^ [(_\-.])(dd\+|ddp|dolby[ .\-_]?digital[ .\-_]?plus|eac3)(?=[ \)\]_.-]|$)/i,
"DD": /(?<![^ [(_\-.])(dd|dolby[ .\-_]?digital|ac3)(?![+p])(?=[ \)\]_.-]|$)/i,
},
languages: {
"Multi": /(?<![^ [(_\-.])(multi|multi[ .\-_]?audio)(?=[ \)\]_.-]|$)/i,
"Dual Audio": /(?<![^ [(_\-.])(dual[ .\-_]?audio)(?=[ \)\]_.-]|$)/i,
"English": /(?<![^ [(_\-.])(english|eng)(?=[ \)\]_.-]|$)/i,
"Hindi": /(?<![^ [(_\-.])(hindi|hin)(?=[ \)\]_.-]|$)/i,
"Japanese": /(?<![^ [(_\-.])(japanese|jap)(?=[ \)\]_.-]|$)/i,
"Spanish": /(?<![^ [(_\-.])(spanish|spa)(?=[ \)\]_.-]|$)/i,
"French": /(?<![^ [(_\-.])(french|fra)(?=[ \)\]_.-]|$)/i,
"German": /(?<![^ [(_\-.])(german|ger)(?=[ \)\]_.-]|$)/i,
"Russian": /(?<![^ [(_\-.])(russian|rus)(?=[ \)\]_.-]|$)/i,
"Chinese": /(?<![^ [(_\-.])(chinese|chi)(?=[ \)\]_.-]|$)/i,
"Korean": /(?<![^ [(_\-.])(korean|kor)(?=[ \)\]_.-]|$)/i,
},
encodes: {
"HEVC (x265)": /(?<![^ [(_\-.])(hevc|x265|h265|h\.265)(?=[ \)\]_.-]|$)/i,
"AVC (x264)": /(?<![^ [(_\-.])(avc|x264|h264|h\.264)(?=[ \)\]_.-]|$)/i,
"AV1": /(?<![^ [(_\-.])(av1)(?=[ \)\]_.-]|$)/i,
}
};
function formatSize(bytes) {
if (!bytes || bytes === 0) return "0 B";
const k = 1000;
const sizes = ["B", "KB", "MB", "GB", "TB"];
const i = Math.floor(Math.log(bytes) / Math.log(k));
return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
function formatDuration(durationMillis) {
if (!durationMillis) return "";
const seconds = Math.floor(durationMillis / 1000);
const minutes = Math.floor(seconds / 60);
const hours = Math.floor(minutes / 60);
return `${hours}h ${minutes % 60}m`;
}
function escapeDriveQuery(str) {
return str.replace(/\\/g, "\\\\").replace(/'/g, "\\'");
}
function parseFile(file) {
let resolution = Object.entries(REGEX.resolutions).find(([_, p]) => p.test(file.name))?.[0] || "Unknown";
let quality = Object.entries(REGEX.qualities).find(([_, p]) => p.test(file.name))?.[0] || "Unknown";
let visualTags = Object.entries(REGEX.visualTags).filter(([_, p]) => p.test(file.name)).map(([tag]) => tag);
let audioTags = Object.entries(REGEX.audioTags).filter(([_, p]) => p.test(file.name)).map(([tag]) => tag);
let languages = Object.entries(REGEX.languages).filter(([_, p]) => p.test(file.name)).map(([tag]) => tag);
let encode = Object.entries(REGEX.encodes).find(([_, p]) => p.test(file.name))?.[0] || "";
if (visualTags.includes("HDR10+")) visualTags = visualTags.filter(t => t !== "HDR" && t !== "HDR10");
else if (visualTags.includes("HDR10")) visualTags = visualTags.filter(t => t !== "HDR");
let type = "movie";
let season = null;
let episode = null;
const seriesMatch = file.name.match(/(?:s|season\s*)(\d{1,2})\s*(?:e|episode\s*|x|ep\s*)(\d{1,3})/i) ||
file.name.match(/(\d{1,2})\s*x\s*(\d{1,3})/i);
if (seriesMatch) {
type = "series";
season = parseInt(seriesMatch[1]);
episode = parseInt(seriesMatch[2]);
}
return {
id: file.id,
name: file.name.trim(),
size: parseInt(file.size) || 0,
formattedSize: formatSize(parseInt(file.size)),
resolution,
quality,
visualTags,
audioTags,
languages,
encode,
duration: parseInt(file.videoMediaMetadata?.durationMillis) || 0,
type,
season,
episode
};
}
function sortStreams(parsedFiles) {
const resRanks = { "2160p": 5, "1080p": 4, "720p": 3, "480p": 2, "Unknown": 1 };
const qualRanks = {
"BluRay REMUX": 9, "BluRay": 8, "WEB-DL": 7, "WEBRip": 6,
"HDRip": 6, "HC HD-Rip": 5, "DVDRip": 4, "HDTV": 3, "CAM": 2, "Unknown": 0
};
return parsedFiles.sort((a, b) => {
if (CONFIG.prioritiseLanguage) {
const aHasLang = a.languages.includes(CONFIG.prioritiseLanguage);
const bHasLang = b.languages.includes(CONFIG.prioritiseLanguage);
if (aHasLang && !bHasLang) return -1;
if (!aHasLang && bHasLang) return 1;
}
const resDiff = (resRanks[b.resolution] || 0) - (resRanks[a.resolution] || 0);
if (resDiff !== 0) return resDiff;
const tagDiff = b.visualTags.length - a.visualTags.length;
if (!CONFIG.considerHdrTagsAsEqual && tagDiff !== 0) return tagDiff;
const qualDiff = (qualRanks[b.quality] || 0) - (qualRanks[a.quality] || 0);
if (qualDiff !== 0) return qualDiff;
return b.size - a.size;
});
}
async function getAccessToken(env, forceRefresh = false) {
const now = Date.now();
if (!forceRefresh && cachedAccessToken && now < tokenExpiryTime) return cachedAccessToken;
if (tokenPromise) return tokenPromise;
tokenPromise = (async () => {
try {
const clientId = env.CLIENT_ID || CONFIG.clientId;
const clientSecret = env.CLIENT_SECRET || CONFIG.clientSecret;
const refreshToken = env.REFRESH_TOKEN || CONFIG.refreshToken;
const params = new URLSearchParams({
client_id: clientId,
client_secret: clientSecret,
refresh_token: refreshToken,
grant_type: "refresh_token",
});
const res = await fetch(API.PCLOUD_OAUTH2_TOKEN, {
method: "POST",
body: params,
headers: { "Content-Type": "application/x-www-form-urlencoded" },
});
if (!res.ok) throw new Error("Failed to get access token: " + await res.text());
const data = await res.json();
cachedAccessToken = data.access_token;
tokenExpiryTime = Date.now() + (data.expires_in * 1000) - 60000;
return cachedAccessToken;
} finally {
tokenPromise = null;
}
})();
return tokenPromise;
}
const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));
// Returns the final Response (even if it's an error) so callers can decide what to do.
// Retries on network errors, 429, 5xx, and 403 quota/rate-limit errors.
async function fetchWithRetry(url, options, maxRetries = 2) {
let lastError;
let lastResponse;
for (let attempt = 0; attempt <= maxRetries; attempt++) {
try {
const response = await fetch(url, options);
if (response.ok) return response;
let retryable = response.status === 429 || response.status >= 500;
if (response.status === 403) {
const bodyText = (await response.clone().text()).toLowerCase();
retryable = bodyText.includes("quota") || bodyText.includes("rate limit") || bodyText.includes("ratelimit");
}
lastResponse = response;
if (!retryable) return response;
if (attempt < maxRetries) {
await sleep(1000 * Math.pow(2, attempt));
}
} catch (err) {
if (options?.signal?.aborted) throw err; // client went away, don't retry
lastError = err;
if (attempt < maxRetries) {
await sleep(1000 * Math.pow(2, attempt));
}
}
}
if (lastResponse) return lastResponse;
throw lastError || new Error("All retries exhausted");
}
async function getFileMeta(fileId, accessToken) {
const url = new URL(API.PCLOUD_FILEINFO);
const params = new URLSearchParams({ file: fileId });
const urlWithParams = url + "?" + params.toString();
const res = await fetchWithRetry(urlWithParams, {
headers: { Authorization: `Bearer ${accessToken}` }
});
if (!res.ok) return null;
return res.json();
}
async function fetchFiles(query, env, orderBy = null, cacheType = 'stream') {
const accessToken = await getAccessToken(env);
const cacheKey = `${query}|${orderBy || ""}`;
const cache = cacheType === 'stream' ? streamCache : catalogCache;
const ttl = cacheType === 'stream' ? STREAM_CACHE_TTL : CATALOG_CACHE_TTL;
const cached = cache.get(cacheKey);
if (cached && (Date.now() - cached.timestamp) < ttl) {
return { files: cached.files, accessToken, fromCache: true };
}
let allFiles = [];
let nextPageToken = null;
let pageCount = 0;
do {
const url = API.PCLOUD_LIST + "?";
const fullUrl = url + "folderid=" + CONFIG.folderIds.join(",") + "&" + "path=" + encodeURIComponent(query) + "&" + "key=" + accessToken;
const res = await fetchWithRetry(fullUrl, {
headers: { Authorization: `Bearer ${accessToken}` }
});
if (!res.ok) throw new Error("Failed to fetch files: " + await res.text());
const data = await res.json();
if (data) allFiles = [...allFiles, ...data];
nextPageToken = data.nextPageToken;
pageCount++;
if (allFiles.length >= CONFIG.maxFilesToFetch || pageCount > 10) break;
} while (nextPageToken);
cache.set(cacheKey, { files: allFiles, timestamp: Date.now() });
if (cache.size > 50) {
const oldestKey = cache.keys().next().value;
cache.delete(oldestKey);
}
return { files: allFiles, accessToken, fromCache: false };
}
function buildStreamQuery(streamRequest) {
const { name, year } = streamRequest.metadata;
let q = `folderid=0 and mimeType contains 'video/' and not name contains 'trailer' and not name contains 'sample'`;
if (CONFIG.folderIds.length > 0) {
q += ` and (${CONFIG.folderIds.map(id => `'${id}' in parents`).join(' or ')})`;
}
const sanitisedName = escapeDriveQuery(
name.replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim()
);
if (streamRequest.type === "movie") {
q += ` and (name contains '${sanitisedName}'`;
if (year) q += ` or name contains '${sanitisedName} ${year}'`;
q += `)`;
} else {
q += ` and (name contains '${sanitisedName}')`;
}
return q;
}
function buildStreamObject(parsed, playbackUrl, accessToken) {
const tagList = [];
if (parsed.visualTags.length > 0) tagList.push(parsed.visualTags.join("/"));
if (parsed.audioTags.includes("Atmos")) tagList.push("ATMOS");
const titleBadge = tagList.length > 0
? `[${CONFIG.addonName}] ${parsed.resolution} • ${tagList.join(" • ")}`
: `[${CONFIG.addonName}] ${parsed.resolution}`;
const line1 = [
parsed.quality !== "Unknown" ? `🎬 ${parsed.quality}` : null,
parse encode ? `🎞️ ${parsed.encode}` : null,
`💾 ${parsed.formattedSize}`
].filter(Boolean).join("  |  ");
const line2 = [
parsed.audioTags.length > 0 ? `🎧 ${parsed.audioTags.join(", ")}` : null,
parsed.languages.length > 0 ? `🌐 ${parsed.languages.join(", ")}` : null,
parsed.duration ? `⏱️ ${formatDuration(parsed.duration)}` : null
].filter(Boolean).join("  |  ");
const description = `${line1}
${line2 ? line2 + "
" : ""}📁 ${parsed.name}`;
const stream = {
name: titleBadge,
description: description,
url: CONFIG.proxiedPlayback ?
`${playbackUrl}/${parsed.id}/${encodeURIComponent(parsed.name)}` :
API.PCLOUD_DOWNLOAD + "?file=" + parsed.id + "&access=" + accessToken,
behaviorHints: {
videoSize: parsed.size,
filename: parsed.name,
bingeGroup: `${CONFIG.addonName}|${parsed.resolution}|${parsed.quality}`
}
};
if (!CONFIG.proxiedPlayback) {
stream.behaviorHints.proxyHeaders = { request: { Authorization: `Bearer ${accessToken}` } };
stream.behaviorHints.notWebReady = true;
}
return stream;
}
async function getMetadata(type, fullId) {
try {
const cinemetaId = fullId.split(":")[0];
const res = await fetch(API.CINEMETA.replace("{type}", type).replace("{id}", cinemetaId));
if (res.ok) {
const data = await res.json();
if (data.meta) return { name: data.meta.name, year: data.meta.year };
}
} catch (e) {}
if (CONFIG.tmdbApiKey && (fullId.startsWith("tmdb") || fullId.includes("tt"))) {
try {
const id = fullId.startsWith("tmdb") ? fullId.split(":")[1] : fullId;
const url = API.TMDB_FIND.replace("{id}", id).replace("{apiKey}", CONFIG.tmdbApiKey);
const res = await fetch(url);
if (res.ok) {
const data = await res.json();
const item = data.movie_results?.[0] || data.tv_results?.[0];
if (item) return { name: item.title || item.name, year: (item.release_date || item.first_air_date)?.split("-")[0] };
}
} catch (e) {}
}
try {
const imdbId = fullId.split(":")[0];
const res = await fetch(API.IMDB_SUGGEST.replace("{id}", imdbId));
if (res.ok) {
const data = await res.json();
const item = data.d?.find(i => i.id === imdbId);
if (item) return { name: item.l, year: item.y };
}
} catch (e) {}
return null;
}
// --- Playback proxy ---
async function handlePlayback(request, env, fileId, rawName) {
const isHead = request.method === "HEAD";
const clientRange = request.headers.get("Range");
// HEAD is answered by asking pCloud for a single byte so we can learn the total size.
const range = isHead ? "bytes=0-0" : (clientRange || "bytes=0-");
const streamUrl = API.PCLOUD_DOWNLOAD + "?file=" + fileId;
let driveResponse;
for (let attempt = 0; attempt < 2; attempt++) {
const accessToken = await getAccessToken(env, attempt > 0);
driveResponse = await fetchWithRetry(streamUrl, {
headers: {
Authorization: `Bearer ${accessToken}`,
Range: range,
"Accept-Encoding": "identity",
},
// If the player drops the connection, drop the Drive connection too.
signal: request.signal,
});
if (driveResponse.status !== 401) break; // 401 = stale token, refresh once and retry
}
const baseHeaders = {
"Access-Control-Allow-Origin": "*",
"Access-Control-Expose-Headers": "Content-Range, Content-Length, Accept-Ranges",
"Accept-Ranges": "bytes",
"Cache-Control": "no-store",
};
// Never throw/return JSON for a failed media request - pass the real status through
// so the player can retry sensibly instead of caching a bogus "video".
if (!driveResponse.ok) {
const errText = await driveResponse.text().catch(() => "");
console.error(`pCloud playback error ${driveResponse.status} for ${fileId}: ${errText.slice(0, 300)}`);
const h = { ...baseHeaders, "Content-Type": "text/plain" };
const cr = driveResponse.headers.get("Content-Range");
if (cr) h["Content-Range"] = cr; // present on 416
return new Response(`pCloud error ${driveResponse.status}`, { status: driveResponse.status, headers: h });
}
// Content type: pCloud often returns application/octet-stream, which some players dislike.
let contentType = driveResponse.headers.get("Content-Type") || "";
if (!contentType.startsWith("video/")) {
let name = rawName || "";
try { name = decodeURIComponent(name); } catch (e) {}
const ext = name.split(".").pop().toLowerCase();
contentType = MIME_BY_EXT[ext] || "video/mp4";
}
const headers = { ...baseHeaders, "Content-Type": contentType };
const contentRange = driveResponse.headers.get("Content-Range");
const contentLength = driveResponse.headers.get("Content-Length");
if (isHead) {
// Content-Range looks like "bytes 0-0/123456789"
const total = contentRange?.split("/")[1];
if (total && total !== "*") headers["Content-Length"] = total;
await driveResponse.body?.cancel();
return new Response(null, { status: 200, headers });
}
if (contentRange) headers["Content-Range"] = contentRange;
if (contentLength) headers["Content-Length"] = contentLength;
return new Response(driveResponse.body, {
status: driveResponse.status, // 206 for ranged, 200 otherwise
headers,
});
}
async function handleRequest(request, env, ctx) {
if (request.method === "OPTIONS") {
return new Response(null, { status: 204, headers: HEADERS });
}
const url = new URL(request.url);
const playbackUrl = url.origin + "/playback";
if (url.pathname === "/manifest.json" || url.pathname === "/") {
const manifest = {
id: "test.pcloud.rocksolid.v5",
version: "5.2.0",
name: CONFIG.addonName,
description: "Fast, cached, auto-sort pCloud catalog for Stremio.",
catalogs: [
{ type: "movie", id: "pc_recent_movies", name: "Recently Added Movies" },
{ type: "series", id: "pc_recent_series", name: "Recently Added Series" },
{ type: "movie", id: "pc_search", name: "pCloud Search", extra: [{ name: "search", isRequired: true }] }
],
resources: [
{ name: "stream", types: ["movie", "series", "anime"] },
{ name: "catalog", types: ["movie", "series"] },
{ name: "meta", types: ["movie", "series"] }
],
types: ["movie", "series", "anime"],
};
return new Response(JSON.stringify(manifest), { headers: HEADERS });
}
const streamMatch = REGEX.stream.exec(url.pathname);
const catalogMatch = REGEX.catalog.exec(url.pathname);
const metaMatch = REGEX.meta.exec(url.pathname);
const playbackMatch = REGEX.playback.exec(url.pathname);
if (!streamMatch && !catalogMatch && !metaMatch && !playbackMatch) {
return new Response("Not Found", { status: 404, headers: HEADERS });
}
try {
// --- PLAYBACK PROXY ---
if (playbackMatch) {
return await handlePlayback(request, env, playbackMatch[1], playbackMatch[2]);
}
// --- META ---
if (metaMatch) {
const fullId = decodeURIComponent(metaMatch[2]);
let fileId = fullId.startsWith("pcloud:") ? fullId.replace("pcloud:", "") : fullId;
if (fileId.includes(":")) fileId = fileId.split(":")[0];
const accessToken = await getAccessToken(env);
const file = await getFileMeta(fileId, accessToken);
if (!file) return new Response(JSON.stringify({ meta: null }), { headers: HEADERS });
const parsed = parseFile(file);
const meta = {
id: `pcloud:${file.id}`,
name: parsed.name,
type: parsed.type,
posterShape: parsed.type === "series" ? "poster" : "landscape",
poster: file.thumbnailLink || "",
background: file.thumbnailLink || "",
description: `Size: ${parsed.formattedSize}
Quality: ${parsed.quality}
Resolution: ${parsed.resolution}`,
};
if (parsed.type === "series") {
meta.videos = [{
id: `pcloud:${file.id}:${parsed.season}:${parsed.episode}`,
title: `S${String(parsed.season).padStart(2, '0')}E${String(parsed.episode).padStart(2, '0')}`,
season: parsed.season,
episode: parsed.episode,
}];
}
return new Response(JSON.stringify({ meta }), { headers: HEADERS });
}
// --- CATALOG ---
if (catalogMatch) {
const catalogId = catalogMatch[2];
const searchTerm = catalogMatch[4] ? decodeURIComponent(catalogMatch[4]) : "";
if (catalogId === "pc_recent_movies" || catalogId === "pc_recent_series") {
const query = `folderid=0 and mimeType contains 'video/' and not name contains 'trailer' and not name contains 'sample'`;
const { files } = await fetchFiles(query, env, "createdTime desc", 'catalog');
const metas = files
.map(f => parseFile(f))
.filter(p => catalogId === "pc_recent_movies" ? p.type === "movie" : p.type === "series")
.slice(0, 50)
.map(p => ({
id: `pcloud:${p.id}`,
name: p.name,
type: p.type,
posterShape: "landscape",
description: `Size: ${p.formattedSize} | ${p.quality} | ${p.resolution}`
}));
return new Response(JSON.stringify({ metas }), { headers: HEADERS });
}
if (catalogId === "pc_search") {
if (!searchTerm) return new Response(JSON.stringify({ metas: [] }), { headers: HEADERS });
const query = `folderid=0 and mimeType contains 'video/' and not name contains 'trailer' and name contains '${escapeDriveQuery(searchTerm)}'`;
const { files } = await fetchFiles(query, env, null, 'catalog');
const metas = files.map(f => {
const p = parseFile(f);
return {
id: `pcloud:${p.id}`,
name: p.name,
type: "movie",
posterShape: "landscape",
description: `${p.formattedSize} • ${p.resolution}`
};
});
return new Response(JSON.stringify({ metas }), { headers: HEADERS });
}
return new Response(JSON.stringify({ metas: [] }), { headers: HEADERS });
}
// --- STREAM ---
if (streamMatch) {
const type = streamMatch[1];
const fullId = decodeURIComponent(streamMatch[2]);
if (fullId.startsWith("pcloud:")) {
let fileId = fullId.replace("pcloud:", "").split(":")[0];
const accessToken = await getAccessToken(env, !CONFIG.proxiedPlayback);
const file = await getFileMeta(fileId, accessToken);
if (!file) return new Response(JSON.stringify({ streams: [] }), { headers: HEADERS });
const parsed = parseFile(file);
return new Response(JSON.stringify({ streams: [buildStreamObject(parsed, playbackUrl, accessToken)] }), { headers: HEADERS });
}
let season, episode;
if (fullId.includes(":")) {
const parts = fullId.split(":");
season = parts.length >= 2 ? parseInt(parts[parts.length - 2]) : undefined;
episode = parts.length >= 1 ? parseInt(parts[parts.length - 1]) : undefined;
}
const metaData = await getMetadata(type, fullId);
if (!metaData) return new Response(JSON.stringify({ streams: [] }), { headers: HEADERS });
const streamRequest = {
type,
metadata: { name: metaData.name, year: metaData.year },
season,
episode
};
const query = buildStreamQuery(streamRequest);
const { files } = await fetchFiles(query, env, null, 'stream');
// Direct mode hands the token to the player, so give it a brand-new one (full ~60 min of life).
const accessToken = await getAccessToken(env, !CONFIG.proxiedPlayback);
let parsedFiles = files.map(f => parseFile(f));
if (streamRequest.type === "series" && streamRequest.season && streamRequest.episode) {
parsedFiles = parsedFiles.filter(p =>
p.type === "series" && p.season === streamRequest.season && p.episode === streamRequest.episode
);
}
const sortedFiles = sortStreams(parsedFiles);
const streams = sortedFiles.map(parsed => buildStreamObject(parsed, playbackUrl, accessToken));
return new Response(JSON.stringify({ streams }), { headers: HEADERS });
}
} catch (error) {
console.error("Worker Error:", error);
const errorMsg = error.message.includes("quota") || error.message.includes("403")
? "⚠️ pCloud rate limited. Please wait a moment."
: error.message;
if (streamMatch) return new Response(JSON.stringify({ streams: [{ name: "⚠️ Error", description: errorMsg }] }), { status: 200, headers: HEADERS });
if (playbackMatch) return new Response(errorMsg, { status: 502, headers: { "Content-Type": "text/plain", "Cache-Control": "no-store", "Access-Control-Allow-Origin": "*" } });
return new Response(JSON.stringify({ error: errorMsg }), { status: 500, headers: HEADERS });
}
}
export default {
async fetch(request, env, ctx) {
return handleRequest(request, env, ctx);
}
};