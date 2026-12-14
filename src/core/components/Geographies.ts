import React, { forwardRef } from "react"
import { useMapContext } from "./MapProvider"
import useGeographies from "../hooks/useGeographies"
import type { GeographiesProps } from "../types"

/**
 * Loads geographic data and renders it through a render-prop `children`
 * function inside a `<g className="rsm-geographies">`. Accepts a URL,
 * TopoJSON, a GeoJSON `FeatureCollection` or an array of features.
 *
 * `children` is not called until at least one feature is available. Use
 * `useGeographies` instead to get the same data without the wrapping `<g>`.
 *
 * @example
 * <Geographies geography="/world-110m.json">
 *   {({ geographies }) =>
 *     geographies.map((geo) => (
 *       <Geography key={geo.rsmKey} geography={geo} fill="#ddd" />
 *     ))
 *   }
 * </Geographies>
 */
const Geographies = forwardRef<SVGGElement, GeographiesProps>(
  (
    { geography, children, parseGeographies, className = "", ...restProps },
    ref
  ) => {
    const { path, projection } = useMapContext()
    const { geographies, outline, borders } = useGeographies({
      geography,
      parseGeographies,
    })

    return React.createElement(
      "g",
      {
        ref,
        className: `rsm-geographies ${className}`,
        ...restProps,
      },
      geographies &&
        geographies.length > 0 &&
        children({ geographies, outline, borders, path, projection })
    )
  }
)

Geographies.displayName = "Geographies"

export default Geographies
