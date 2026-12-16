
# Changelog

## v5.1.0 2026-12-16

- `useGeographies` / `Geographies` no longer download a URL again when
  `parseGeographies` is a new function on every render. Only the parse runs again.
- GeoJSON or TopoJSON passed as an object is now rendered on the first render,
  including during server rendering, instead of after an effect.
- Removed the `JSON.stringify` of `geography` on every render. Objects and arrays
  are now compared one level deep, so new `[a, b]` or `{ type, features }`
  literals are still not parsed again; data rebuilt deeply on every render is.
- `parseGeographies` now runs during render, so it must not have side effects.
- Smaller bundles: `d3-geo` is now imported by name, so bundlers can drop the
  parts the library doesn't use. A test app using `ComposableMap`, `Geographies`
  and `Geography` shrank by about 8.7 KB minified (3 KB gzipped).
- An unknown `projection` name now throws `react-simple-maps: unknown projection
  "…"` listing the valid names, instead of `… is not a function`.
- Added `"sideEffects": false`, so bundlers can drop the zoom code when only
  core components are imported from the root. In a test app, the root import of
  `ComposableMap`, `Geographies` and `Geography` went from 88 KB to 75 KB
  minified. `react-simple-maps/core` is still smaller (37 KB), because
  `d3-zoom` pulls in `d3-transition`, which bundlers must keep.
- Removed `d3-color` and `d3-interpolate` from `dependencies`. The library never
  imported them; `d3-zoom` still installs them as its own dependencies.
- React 16.8 and 17 are no longer tested. They remain in the peer range for v5 and
  should keep working, but v6 will require React 18 or newer.
- Added CI that runs the type-check and tests on React 18 and 19, and checks the
  published package.
- Added a status line and notes for AI assistants and v3 users to the README.

## v5.0.6 2026-12-15

- Fixed importing the library from a Next.js server component failing with
  `createContext is not a function`. The ESM and CJS builds now start with a
  `"use client"` directive.
- Fixed trackpad pinch-to-zoom in `ZoomableGroup` / `useZoomPan`. Pinch gestures arrive as
  wheel events with `ctrlKey` set, which the default filter rejected. The default filter
  now matches d3-zoom's own: ctrl is only rejected for non-wheel events. A custom
  `filterZoomEvent` is unaffected.
- Fixed a race in `useGeographies` where a slower response for a previous `geography` URL
  could overwrite the newer one.
- The build now cleans `dist` first, so the published package no longer ships unused
  chunks from earlier builds.
- Added TSDoc descriptions, defaults and examples to all components, hooks and prop
  types, so editors show them on hover.

## v5.0.5 2026-09-12

- Updated the version badge in the README. No code changes.

## v5.0.4 2026-09-12

- Fixed the default stroke width of `Sphere` not matching `Graticule`. `Sphere` no longer
  sets `strokeWidth={0.5}` by default, so both use the SVG default of `1`. To keep the
  previous look, pass `strokeWidth={0.5}` to `Sphere`.
- Removed the explicit `strokeWidth` from `SphereProps`. It is still accepted through
  the inherited SVG path props.
- Set the package `homepage` to https://www.react-simple-maps.io/ and updated the README.

## v5.0.3 2026-09-07

- Fixed `ZoomableGroup` / `useZoomPan` rendering at the origin on the first render and
  then jumping to the given `center` and `zoom`. The initial position is now computed
  from `center` and `zoom`, so the map mounts in the right place.

## v5.0.2 2026-09-06

- Added `geoAlbers`, `geoAlbersUsa` and `geoNaturalEarth1` to the `ProjectionName` type,
  so they can be passed as `ComposableMap`'s `projection` without a type error.

## v5.0.1 2026-09-05

- Fixed `ComposableMap` rendering `width`/`height` as svg attributes, which made maps
  fixed-size. They again set only the `viewBox` and the projection translation, so the
  map is responsive as in previous versions.
- Fixed `@types/d3-geo`, `@types/d3-zoom`, `@types/geojson` and
  `@types/topojson-specification` being devDependencies despite appearing in the public
  type definitions. They are now regular dependencies, so props such as
  `ComposableMap`'s `projection` and `Geographies`' `geography` no longer resolve to
  `any` in consuming projects.

## v5.0.0 2026-08-28

- Rewritten in TypeScript, with full type coverage across the public API
- Restructured as a single package with subpath exports:
  - `import { ComposableMap, ZoomableGroup } from "react-simple-maps"` (everything)
  - `import { ComposableMap } from "react-simple-maps/core"` (core only, no zoom/pan dependencies)
  - `import { ZoomableGroup } from "react-simple-maps/zoom"` (zoom/pan only)
- Bugfixes for `useZoomPan`, `useGeographies`, `Marker`, and `Annotation`
- Added a full automated test suite (145 tests) with near-complete statement/branch coverage

## v3.0.0 2022-07-25

- Added `forwardRef` to mapping components
- Added `ZoomPanContext` and `ZoomPanProvider`
- Added `useZoomPanContext` and `useMapContext` hooks
- Added support for React 18
