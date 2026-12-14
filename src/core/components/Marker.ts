import React, { forwardRef } from "react"
import { useMapContext } from "./MapProvider"
import type { MarkerProps } from "../types"

/**
 * Places its children at a geographic point by translating a `<g>`. Draw the
 * marker in pixel space with the point at `(0, 0)`.
 *
 * Renders nothing if the projection can't project the point, e.g. a location
 * outside the USA with `geoAlbersUsa`.
 *
 * @example
 * <Marker coordinates={[-74.006, 40.7128]}>
 *   <circle r={4} fill="#f00" />
 * </Marker>
 */
const Marker = forwardRef<SVGGElement, MarkerProps>(
  ({ coordinates, children, className = "", ...restProps }, ref) => {
    const { projection } = useMapContext()
    const projected = projection(coordinates)

    if (!projected) return null

    const [x, y] = projected

    return React.createElement(
      "g",
      {
        ref,
        transform: `translate(${x}, ${y})`,
        className: `rsm-marker ${className}`,
        ...restProps,
      },
      children
    )
  }
)

Marker.displayName = "Marker"

export default Marker
