import React, { forwardRef } from "react"
import { MapProvider } from "./MapProvider"
import type { ComposableMapProps } from "../types"

/**
 * Root of every map. Renders an `<svg>` with a `viewBox` of
 * `0 0 width height`, creates the projection, and provides it (through
 * `MapProvider`) to every map component inside it.
 *
 * The SVG gets no `width`/`height` attributes, so it scales to its container;
 * size it with CSS. The forwarded ref points to the `<svg>`.
 *
 * @example
 * <ComposableMap projection="geoEqualEarth">
 *   <Geographies geography="/world-110m.json">
 *     {({ geographies }) =>
 *       geographies.map((geo) => <Geography key={geo.rsmKey} geography={geo} />)
 *     }
 *   </Geographies>
 * </ComposableMap>
 */
const ComposableMap = forwardRef<SVGSVGElement, ComposableMapProps>(
  (
    {
      width = 800,
      height = 600,
      projection = "geoEqualEarth",
      projectionConfig = {},
      className = "",
      children,
      ...restProps
    },
    ref
  ) => {
    return React.createElement(
      MapProvider,
      {
        width,
        height,
        projection,
        projectionConfig,
      },
      React.createElement("svg", {
        ref,
        viewBox: `0 0 ${width} ${height}`,
        className: `rsm-svg ${className}`,
        ...restProps,
        children,
      })
    )
  }
)

ComposableMap.displayName = "ComposableMap"

export default ComposableMap
