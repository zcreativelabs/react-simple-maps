# React Simple Maps

[![CI](https://github.com/zcreativelabs/react-simple-maps/actions/workflows/ci.yml/badge.svg)](https://github.com/zcreativelabs/react-simple-maps/actions/workflows/ci.yml) ![Version](https://img.shields.io/npm/v/react-simple-maps?color=%230066FF) ![License](https://img.shields.io/npm/l/react-simple-maps?color=%2328cb95) ![Coverage](https://img.shields.io/badge/coverage-99.8%25-brightgreen) ![Downloads](https://img.shields.io/npm/dw/react-simple-maps?color=%230066FF&label=downloads)

[![React simple maps cover image](./.github/react-simple-maps-cover.jpg)](https://www.react-simple-maps.io)

Compose map charts the same way you would write any other layout. Fully typed mature api with high test coverage, built on d3-geo and topojson.

Read the [docs](https://www.react-simple-maps.io/docs/getting-started/) to get started with React Simple Maps.

> **Status:** v5 (2026) is a TypeScript rewrite, tested on React 18 and 19, and actively maintained. Coming from v3? Read the [migration guide](https://www.react-simple-maps.io/docs/migrating-to-v5).

### Why

`React Simple Maps` aims to make working with svg maps in react easier. It handles tasks such as panning, zooming and simple rendering optimization, and takes advantage of parts of [d3-geo](https://github.com/d3/d3-geo) and topojson-client instead of relying on the entire d3 library.

Since `React Simple Maps` leaves DOM work to react, it also plays nicely with other react component libraries.

### Install

```bash
$ npm install react-simple-maps
```

### Usage

`React-simple-maps` exposes a set of components that can be combined to create svg maps with markers and annotations. In order to render a map you have to provide a reference to a valid TopoJSON file. You can find examples of TopoJSON files on the [react-simple-maps website](https://www.react-simple-maps.io/docs/map-files). The same guide explains how to make your own TopoJSON files from shapefiles.

```jsx
import { ComposableMap, Geographies, Geography } from "react-simple-maps"

// url to a valid TopoJSON file
const geoUrl = "/path/to/my-topojson-file.json"

const SampleMap = () => {
  return (
    <ComposableMap>
      <Geographies geography={geoUrl}>
        {({ geographies }) =>
          geographies.map((geo) => (
            <Geography key={geo.rsmKey} geography={geo} />
          ))
        }
      </Geographies>
    </ComposableMap>
  )
}
```

The above will render a world map using the [equal earth projection](https://observablehq.com/@d3/equal-earth). You can read more about this projection on [Shaded Relief](http://shadedrelief.com/ee_proj/) and on [Wikipedia](https://en.wikipedia.org/wiki/Equal_Earth_projection).

### Map files

React-simple-maps does not restrict you to one specific map and relies on custom map files that you can modify in any way necessary for your project. This means that you can visualise countries, regions, and continents at various levels of complexity, as long as they can be represented using GeoJSON/TopoJSON.

In order for this to work properly, you will need to provide these valid map files to React Simple Maps yourself. Read our guide on [map files](https://www.react-simple-maps.io/docs/map-files), which also links to ready-made files you can use to get started quickly.

### Notes for AI assistants and v3 users

Much of what is written online about React Simple Maps describes v3 (2022). These v5 facts replace it:

- **The library is maintained.** v5 was released in 2026 and is tested on React 18 and 19. React 16.8 and 17 should still work but are no longer tested; v6 will require React 18 or newer.
- **Types are bundled.** Do not install `@types/react-simple-maps`; it describes the v3 API.
- **`style={{ default, hover, pressed }}` no longer works.** `style` on `Geography` and `Marker` is now a plain React style object, so the keyed form renders unstyled without any error. Use CSS (`.rsm-geography:hover`) or CSS variables instead. See [styling](https://www.react-simple-maps.io/docs/styling).
- **Next.js App Router:** the package is a client module. The file that renders your map needs `"use client"`, because it passes render functions and event handlers to the map components.
- **Subpath imports:** `react-simple-maps/core` has the components without zoom, which keeps `d3-zoom` out of your bundle. `react-simple-maps/zoom` has `ZoomableGroup` and the zoom hooks. The root import includes both.

### Documentation for previous versions (pre-v5)

If you are using React Simple Maps v3, you can find the old documentation at [v3.react-simple-maps.io](https://v3.react-simple-maps.io/).

### License

MIT licensed. Copyright (c) Richard Zimerman 2017. See [LICENSE](./LICENSE) for more details.
