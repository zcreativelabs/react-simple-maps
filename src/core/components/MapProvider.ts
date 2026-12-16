import React, { createContext, useMemo, useContext, ReactNode } from "react"
import {
  geoPath,
  geoAlbers,
  geoAlbersUsa,
  geoAzimuthalEqualArea,
  geoAzimuthalEquidistant,
  geoConicConformal,
  geoConicEqualArea,
  geoConicEquidistant,
  geoEqualEarth,
  geoEquirectangular,
  geoGnomonic,
  geoMercator,
  geoNaturalEarth1,
  geoOrthographic,
  geoStereographic,
  geoTransverseMercator,
} from "d3-geo"
import type { GeoProjection, GeoConicProjection } from "d3-geo"
import type { MapContextType, ProjectionName, ProjectionConfig } from "../types"

// Named imports (instead of `import * as d3Geo`) let bundlers drop the parts of
// d3-geo the library doesn't use.
const projectionFactories: Record<
  ProjectionName,
  () => GeoProjection | GeoConicProjection
> = {
  geoAlbers,
  geoAlbersUsa,
  geoAzimuthalEqualArea,
  geoAzimuthalEquidistant,
  geoConicConformal,
  geoConicEqualArea,
  geoConicEquidistant,
  geoEqualEarth,
  geoEquirectangular,
  geoGnomonic,
  geoMercator,
  geoNaturalEarth1,
  geoOrthographic,
  geoStereographic,
  geoTransverseMercator,
}

function isConicProjection(
  proj: GeoProjection | GeoConicProjection
): proj is GeoConicProjection {
  return "parallels" in proj
}

/**
 * React context holding the map's size, projection and path generator.
 * Prefer `useMapContext()`, which throws a clear error outside a map.
 */
export const MapContext = createContext<MapContextType | undefined>(undefined)

interface MakeProjectionProps {
  projectionConfig?: ProjectionConfig
  projection?: ProjectionName | GeoProjection
  width?: number
  height?: number
}

const makeProjection = ({
  projectionConfig = {},
  projection = "geoEqualEarth",
  width = 800,
  height = 600,
}: MakeProjectionProps) => {
  const isFunc = typeof projection === "function"

  if (isFunc) return projection

  // Own-property check, so names like "toString" are rejected too.
  if (!Object.prototype.hasOwnProperty.call(projectionFactories, projection)) {
    throw new Error(
      `react-simple-maps: unknown projection "${projection}". Use one of ` +
        `${Object.keys(projectionFactories).join(", ")}, or pass a d3-geo ` +
        `projection function.`
    )
  }

  const proj = projectionFactories[projection]().translate([
    width / 2,
    height / 2,
  ])

  if (projectionConfig.center) proj.center(projectionConfig.center)
  if (projectionConfig.rotate) {
    const [lambda, phi, gamma] = projectionConfig.rotate
    proj.rotate(
      gamma === undefined ? [lambda, phi] : [lambda, phi, gamma]
    )
  }
  if (projectionConfig.scale) proj.scale(projectionConfig.scale)
  if (projectionConfig.parallels && isConicProjection(proj)) {
    proj.parallels(projectionConfig.parallels)
  }

  return proj
}

interface MapProviderProps {
  width?: number
  height?: number
  projection?: ProjectionName | GeoProjection
  projectionConfig?: ProjectionConfig
  children?: ReactNode
}

/**
 * Creates a projection and provides it to map components, without rendering
 * any element itself. `ComposableMap` uses it internally; use it directly only
 * to render map components inside an `<svg>` you manage yourself. Accepts the
 * same `width`, `height`, `projection` and `projectionConfig` props as
 * `ComposableMap`.
 */
const MapProvider = ({
  width = 800,
  height = 600,
  projection = "geoEqualEarth",
  projectionConfig = {},
  children,
}: MapProviderProps) => {
  const [cx, cy] = projectionConfig.center || []
  const [rx, ry, rz] = projectionConfig.rotate || []
  const [p1, p2] = projectionConfig.parallels || []
  const s = projectionConfig.scale || null

  const projMemo = useMemo(() => {
    return makeProjection({
      projectionConfig: {
        center:
          typeof cx === "number" && typeof cy === "number"
            ? [cx, cy]
            : undefined,
        rotate:
          typeof rx === "number" && typeof ry === "number"
            ? [rx, ry, rz]
            : undefined,
        parallels:
          typeof p1 === "number" && typeof p2 === "number"
            ? [p1, p2]
            : undefined,
        scale: s || undefined,
      },
      projection,
      width,
      height,
    })
  }, [width, height, projection, cx, cy, rx, ry, rz, p1, p2, s])

  const value: MapContextType = useMemo(() => {
    return {
      width,
      height,
      projection: projMemo,
      path: geoPath().projection(projMemo),
    }
  }, [width, height, projMemo])

  return React.createElement(MapContext.Provider, { value }, children)
}

/**
 * Returns the current map's `width`, `height`, `projection` and `path`.
 * Use it to build custom map components, e.g. project a point with
 * `projection([lon, lat])`.
 *
 * @throws If called outside `ComposableMap` or `MapProvider`.
 */
const useMapContext = (): MapContextType => {
  const context = useContext(MapContext)
  if (!context) {
    throw new Error("useMapContext must be used within MapProvider")
  }
  return context
}

export { MapProvider, useMapContext }
