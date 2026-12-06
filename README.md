# Internet Archive Stremio Addon

A personal Stremio addon for discovering and playing publicly accessible moving-image items from the Internet Archive.

## Features
- Search Internet Archive video records.
- Browse featured, movies, television, animation, documentaries, horror, science-fiction and classic-film catalogs.
- Display Archive-generated poster thumbnails and item metadata.
- Resolve a public, Stremio-compatible MP4, M4V, WebM or Ogg video file from item metadata.
- No API key is required for public read-only Archive search and metadata endpoints.

This first release focuses on moving-image items (mediatype:movies), not every Archive media type. Books, audio, software and static images are not playable video and are outside the first release's catalogs.

## Run locally
Requires Node.js 20 or newer.

    npm install
    npm start

Open http://localhost:7000/manifest.json in a browser, then install that URL in Stremio. For remote hosting, use the HTTPS manifest URL.

## Deploy on Render
This repository includes render.yaml. To deploy:
1. Sign in to Render and choose New > Blueprint.
2. Connect this GitHub repository.
3. Accept the service defined in render.yaml.
4. Once deployment finishes, use https://YOUR-SERVICE.onrender.com/manifest.json in Stremio.

A Render account and explicit repository connection are required; this repository cannot deploy itself to an external hosting account.

## Internet Archive APIs
- Search: https://archive.org/advancedsearch.php
- Item metadata and file list: https://archive.org/metadata/{identifier}
- Poster thumbnail: https://archive.org/services/img/{identifier}
- Direct file access: https://archive.org/download/{identifier}/{filename}

The addon uses public read-only APIs and does not scrape item webpages or bypass access controls.

## Rights and availability
Internet Archive records can have different copyright, license and access conditions. A publicly reachable file is not automatically public domain or licensed for redistribution. The addon displays rights metadata when available and links playback to the item's original Archive file. Users are responsible for respecting the rights and access terms associated with each item. Restricted or unavailable items may return no playable stream.

## Development
    npm run check
    npm test
