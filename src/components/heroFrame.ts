/**
 * The home hero pans down TOWER_PICTURE, shown 1.5 times as wide as the fly-in video
 * (ZOOM in scripts/render-tour.py). At the top of the page it shows exactly the video's
 * first frame, so starting the tour changes nothing on screen until the camera moves.
 * All three files are made by that script.
 */
export const TOWER_PICTURE = '/images/tower.webp?v=forest-hd-2';
/** Pixel-aligned moonlit forest & real-life under-tree uplighting layer for Dark Mode (rows 2050..3640 of 3640). */
export const NIGHT_LANDSCAPE_PICTURE = '/images/tower-night-landscape.webp?v=forest-hd-2';
export const NIGHT_LANDSCAPE_TOP = (2050 / 3640) * 100;
export const NIGHT_LANDSCAPE_HEIGHT = ((3640 - 2050) / 3640) * 100;
/** Pixel-aligned photorealistic 9 PM illuminated Condotel tower & crystal-clear glass lobby for Dark Mode. */
export const NIGHT_BUILDING_PICTURE = '/images/tower-night-building.webp?v=night-bldg-1';
export const NIGHT_BUILDING_LEFT = (2280 / 5760) * 100;
export const NIGHT_BUILDING_TOP = (1020 / 3640) * 100;
export const NIGHT_BUILDING_WIDTH = (1200 / 5760) * 100;
export const NIGHT_BUILDING_HEIGHT = (2520 / 3640) * 100;
/** The cloud round the tower, drawn over TOWER_PICTURE; it covers these rows of its 3640. */
export const CLOUD_PICTURE = '/images/tower-cloud.webp';
export const CLOUD_TOP = (1640 / 3640) * 100;
export const CLOUD_HEIGHT = ((2620 - 1640) / 3640) * 100;
export const FIRST_FRAME = '/videos/11-enter-first.jpg';
export const TOUR_VIDEO = '/videos/11-enter.mp4';
