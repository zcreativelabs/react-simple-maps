import { ReactNode, SVGProps } from "react"
import {
  Feature,
  FeatureCollection,
  Geometry,
  GeoJsonObject,
  MultiLineString,
} from "geojson"
import { GeoPermissibleObjects, GeoProjection } from "d3-geo"
import type { Topology } from "topojson-specification"

// Projection types

/**
 * Name of a built-in d3-geo projection factory. Pass one to
 * `ComposableMap`'s `projection` prop to have the map build and configure the
 * projection for you. To use any other projection, pass a configured
 * `GeoProjection` instance instead.
 */
export type ProjectionName =
  | "geoAlbers"
  | "geoAlbersUsa"
  | "geoAzimuthalEqualArea"
  | "geoAzimuthalEquidistant"
  | "geoConicConformal"
  | "geoConicEqualArea"
  | "geoConicEquidistant"
  | "geoEqualEarth"
  | "geoEquirectangular"
  | "geoGnomonic"
  | "geoMercator"
  | "geoNaturalEarth1"
  | "geoOrthographic"
  | "geoStereographic"
  | "geoTransverseMercator"

/**
 * Options applied to a named projection (`ProjectionName`). Ignored when
 * `projection` is a `GeoProjection` instance; configure that instance
 * directly instead.
 */
export interface ProjectionConfig {
  /** Geographic point placed at the center of the map, as `[longitude, latitude]`. */
  center?: [number, number]
  /**
   * Spherical rotation in degrees, as `[lambda, phi, gamma?]`. Use it to
   * re-center the globe: rotating by the negated longitude puts that
   * meridian in the middle, e.g. `[-10, 0, 0]` centers a world map on 10°E,
   * and `[-100, -30, 0]` turns an orthographic globe to face 100°E, 30°N.
   */
  rotate?: [number, number, number?]
  /**
   * Standard parallels in degrees, as `[phi0, phi1]`. Only used by conic
   * projections (`geoAlbers`, `geoConicConformal`, `geoConicEqualArea`,
   * `geoConicEquidistant`); ignored by every other projection.
   */
  parallels?: [number, number]
  /**
   * Projection scale factor. Larger values zoom in. When omitted, d3-geo's
   * default for that projection is used, which may not fill the map's
   * `width`/`height`.
   */
  scale?: number
}

// Map context types

/** Value provided by `MapProvider` and read with `useMapContext()`. */
export interface MapContextType {
  /** Width of the map's coordinate space. */
  width: number
  /** Height of the map's coordinate space. */
  height: number
  /**
   * The projection in use. Call it with `[longitude, latitude]` to get SVG
   * `[x, y]`, or use `projection.invert` to go the other way.
   */
  projection: GeoProjection
  /** d3 `geoPath` bound to `projection`. Returns an SVG path string, or `null` if nothing is visible. */
  path: (geometry: GeoPermissibleObjects) => string | null
}

// Geography types

/**
 * A GeoJSON feature prepared for rendering, as yielded by `Geographies` and
 * `useGeographies`. Original feature data such as `properties` and `id` is
 * preserved.
 */
export interface Geography extends Feature<Geometry> {
  /** Stable key for React lists, e.g. `<Geography key={geo.rsmKey} />`. */
  rsmKey: string
  /** Precomputed SVG path for this feature under the current projection. */
  svgPath: string | null
}

/**
 * A TopoJSON mesh (shared or exterior arcs) prepared for rendering. Only
 * available when the source geography is TopoJSON.
 */
export interface Mesh extends MultiLineString {
  /** Stable key for React lists (`"outline"` or `"borders"`). */
  rsmKey: string
  /** Precomputed SVG path for this mesh under the current projection. */
  svgPath: string | null
}

// Component prop types
/**
 * Props for `ComposableMap`, the root `<svg>` of every map. It creates the
 * projection and provides it to all child components.
 *
 * @example
 * <ComposableMap projection="geoAlbersUsa" width={800} height={500}>
 *   <Geographies geography="/us-states.json">
 *     {({ geographies }) =>
 *       geographies.map((geo) => <Geography key={geo.rsmKey} geography={geo} />)
 *     }
 *   </Geographies>
 * </ComposableMap>
 */
export interface ComposableMapProps extends Omit<
  SVGProps<SVGSVGElement>,
  "width" | "height"
> {
  /**
   * Coordinate space of the map, used for the `viewBox` and to translate the
   * projection. Not emitted as an SVG `width`/`height` attribute — the map is
   * responsive by default, so size it with CSS (e.g. `.rsm-svg { width: 100% }`).
   *
   * @defaultValue 800
   */
  width?: number
  /**
   * Coordinate space height. See `width`.
   *
   * @defaultValue 600
   */
  height?: number
  /**
   * Projection to use: either the name of a built-in d3-geo projection, or a
   * fully configured `GeoProjection` instance (e.g.
   * `geoMercator().scale(150)`). An instance is used as-is: it is not
   * translated to the map's center and `projectionConfig` is ignored.
   *
   * @defaultValue "geoEqualEarth"
   */
  projection?: ProjectionName | GeoProjection
  /** Center, rotation, parallels and scale for a named `projection`. */
  projectionConfig?: ProjectionConfig
  /** Added to the root `<svg>` after the built-in `rsm-svg` class. */
  className?: string
  children?: ReactNode
}

/**
 * Props for `Geographies`, which loads geographic data and renders it through
 * a render-prop `children` function inside a `<g>`.
 */
export interface GeographiesProps extends Omit<
  SVGProps<SVGGElement>,
  "children"
> {
  /**
   * Geographic data to render: a URL to a TopoJSON or GeoJSON file (fetched
   * on the client only), a TopoJSON `Topology`, a GeoJSON
   * `FeatureCollection`, or an array of GeoJSON features. For TopoJSON, only
   * the first entry in `objects` is used.
   *
   * Objects are used on the first render, including on the server. They are
   * compared one level deep, so a new `[a, b]` or `{ type, features }`
   * literal on every render is not parsed again. Data rebuilt deeply on every
   * render is; keep it in a module-level constant or `useMemo` instead.
   */
  geography: string | GeoJsonObject | GeoJsonObject[]
  /**
   * Render function called with the prepared data. Map over `geographies`
   * to render a `Geography` for each feature. Not called until at least one
   * feature is available, so the `<g>` stays empty while a URL is loading.
   *
   * `outline` and `borders` are only set for TopoJSON input: `borders` holds
   * the arcs shared between features (internal borders), and `outline` holds
   * the arcs used by only one feature (coastlines and outer edges).
   */
  children: (props: {
    geographies: Geography[]
    outline?: Mesh
    borders?: Mesh
    path: (geometry: GeoPermissibleObjects) => string | null
    projection: GeoProjection
  }) => ReactNode
  /**
   * Transforms the feature list before rendering, e.g. to filter out
   * Antarctica or merge in data. Runs during render, so it must not have side
   * effects. A new function on every render re-runs the parse (never the
   * fetch), so for large data pass a stable reference: a module-level
   * function or `useCallback`.
   */
  parseGeographies?: (features: Feature<Geometry>[]) => Feature<Geometry>[]
  /** Added to the `<g>` after the built-in `rsm-geographies` class. */
  className?: string
}

/**
 * Props for `Geography`, which renders one feature as a `<path>`. All other
 * SVG path props (`fill`, `stroke`, `onClick`, `style`, …) are passed through.
 */
export interface GeographyProps extends SVGProps<SVGPathElement> {
  /** A feature from the `geographies` array yielded by `Geographies`. */
  geography: Geography
  /** Added to the `<path>` after the built-in `rsm-geography` class. */
  className?: string
}

/**
 * Props for `Marker`, which positions its children at a geographic point by
 * translating a `<g>`. Children are drawn in pixel space with the point at
 * `(0, 0)`, e.g. `<circle r={4} />`.
 */
export interface MarkerProps extends SVGProps<SVGGElement> {
  /** Location as `[longitude, latitude]`. Note the order: longitude first. */
  coordinates: [number, number]
  children: ReactNode
  /** Added to the `<g>` after the built-in `rsm-marker` class. */
  className?: string
}

/** Props for `Graticule`, which draws a grid of meridians and parallels. */
export interface GraticuleProps extends Omit<
  SVGProps<SVGPathElement>,
  "children"
> {
  /** @defaultValue "transparent" */
  fill?: string
  /** @defaultValue "currentcolor" */
  stroke?: string
  /**
   * Spacing between grid lines in degrees, as `[longitude, latitude]`.
   *
   * @defaultValue [10, 10]
   */
  step?: [number, number]
  /** Added to the `<path>` after the built-in `rsm-graticule` class. */
  className?: string
}

/**
 * Props for `Sphere`, which draws the outline of the whole globe under the
 * current projection. Useful as an ocean background or a map frame.
 */
export interface SphereProps extends Omit<
  SVGProps<SVGPathElement>,
  "children"
> {
  /**
   * Id of the `<clipPath>` that `Sphere` renders alongside its outline (the
   * visible path itself gets no id). Reference it to clip other content to
   * the globe, e.g. `clipPath="url(#rsm-sphere)"`. Set a unique value when
   * rendering more than one map on a page.
   *
   * @defaultValue "rsm-sphere"
   */
  id?: string
  /** @defaultValue "transparent" */
  fill?: string
  /** @defaultValue "currentcolor" */
  stroke?: string
  /** Added to the `<path>` after the built-in `rsm-sphere` class. */
  className?: string
}

/**
 * Props for `Line`, which draws a line between geographic points. Segments
 * follow great circles, so long lines curve on most projections.
 *
 * Give either `from` and `to` for a single segment, or `coordinates` for a
 * multi-point line.
 */
export interface LineProps extends Omit<
  SVGProps<SVGPathElement>,
  "children" | "from" | "to"
> {
  /**
   * Start point as `[longitude, latitude]`. Ignored when `coordinates` is set.
   *
   * @defaultValue [0, 0]
   */
  from?: [number, number]
  /**
   * End point as `[longitude, latitude]`. Ignored when `coordinates` is set.
   *
   * @defaultValue [0, 0]
   */
  to?: [number, number]
  /** Points of a multi-segment line, each as `[longitude, latitude]`. Takes precedence over `from`/`to`. */
  coordinates?: Array<[number, number]>
  /** @defaultValue "currentcolor" */
  stroke?: string
  /** @defaultValue 3 */
  strokeWidth?: number
  /** @defaultValue "transparent" */
  fill?: string
  /** Added to the `<path>` after the built-in `rsm-line` class. */
  className?: string
}

/**
 * Props for `Annotation`, which places a label offset from a geographic point
 * and draws a connector line back to it.
 */
export interface AnnotationProps extends Omit<
  SVGProps<SVGGElement>,
  "children"
> {
  /** The annotated point as `[longitude, latitude]`. */
  subject: [number, number]
  /** Label content, drawn in pixel space at the end of the connector. */
  children: ReactNode
  /**
   * Props for the connector `<path>`, e.g. `{ stroke: "#666", strokeWidth: 1 }`.
   * Merged over the defaults `fill: "transparent"` and `stroke: "#000"`.
   */
  connectorProps?: SVGProps<SVGPathElement>
  /**
   * Horizontal offset of the label from the subject, in SVG units.
   *
   * @defaultValue 30
   */
  dx?: number
  /**
   * Vertical offset of the label from the subject, in SVG units.
   *
   * @defaultValue 30
   */
  dy?: number
  /**
   * Curvature of the connector: `0` is straight, larger values bend it
   * further. Pass `[x, y]` to set each axis separately.
   *
   * @defaultValue 0
   */
  curve?: number | [number, number]
  /** Added to the `<g>` after the built-in `rsm-annotation` class. */
  className?: string
}

// Hook types

/**
 * Options for `useGeographies`, the hook behind `Geographies`. It must be
 * called inside a `ComposableMap` or `MapProvider`.
 */
export interface UseGeographiesProps {
  /** Same as `GeographiesProps.geography`. */
  geography: string | GeoJsonObject | GeoJsonObject[]
  /** Same as `GeographiesProps.parseGeographies`. */
  parseGeographies?: (features: Feature<Geometry>[]) => Feature<Geometry>[]
}

/** Prepared data returned by `useGeographies`. */
export interface UseGeographiesReturn {
  /** Features ready to render. Empty while a URL is loading. */
  geographies: Geography[]
  /** Arcs used by only one feature (coastlines, outer edges). TopoJSON input only. */
  outline?: Mesh
  /** Arcs shared between features (internal borders). TopoJSON input only. */
  borders?: Mesh
}

// Utility function types
export interface TransformObject {
  x: number
  y: number
  k: number
}

export type FetchResult = Topology | FeatureCollection
