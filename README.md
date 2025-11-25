# stac-healpix-stats-viewer

A minimal React + Vite web application for visualizing STAC (SpatioTemporal Asset Catalog) data using HEALPix aggregation and scene footprints on an interactive map.

## Features
- Interactive map with HEALPix cell overlays and scene footprints
- Timeline slicer for temporal filtering with histogram
- Info panel with legend and statistics
- Light/dark theme toggle
- Configurable via `config.json`

## Requirements
- Node.js (v16 or newer recommended)
- npm (v8 or newer recommended)
- A running STAC API backend (see `config.json` for API URL)
- **The STAC API must support HEALPix frequency aggregations** (i.e., it must provide a `datetime_frequency` aggregation and HEALPix cell-based aggregations for the selected collection)

## Setup
1. Clone this repository:
   ```sh
   git clone <repo-url>
   cd stac-healpix-stats-viewer
   ```
2. Install dependencies:
   ```sh
   npm install
   ```
3. Configure the STAC API endpoint and map settings in `config.json` if needed.
4. Start the development server:
   ```sh
   npm run dev
   ```
5. Open your browser to the local address shown in the terminal (usually http://localhost:5173).

## Notes
- The app expects a STAC API with datetime_frequency and HEALPix cell aggregations support.
- HEALPix aggregation defaults to auto-level based on zoom, but can be manually selected in the sidebar.
- Scene mode is available at higher zoom levels (see `sceneMinZoom` in config).

## License
Apache License 2.0. See [LICENSE](LICENSE) for details.
