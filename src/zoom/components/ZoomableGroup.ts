import React, { forwardRef } from "react"
import { useMapContext } from "../../core/index"
import { ZoomPanProvider } from "./ZoomPanProvider"
import useZoomPan from "../hooks/useZoomPan"
import type { ZoomableGroupProps } from "../types"

/**
 * Adds mouse, wheel, touch and trackpad zoom and pan to its children. Place
 * it inside `ComposableMap`, around the content that should move.
 *
 * Renders an outer `<g>` with a transparent rect covering the map, which
 * receives gestures, and an inner `<g className="rsm-zoomable-group">`,
 * which holds the transformed children and receives the forwarded ref.
 * Children can read the current transform with `useZoomPanContext()`.
 *
 * Changing `center` or `zoom` moves the map without firing the move
 * callbacks, so it is safe to set them from `onMoveEnd`.
 *
 * @example
 * <ComposableMap>
 *   <ZoomableGroup center={[0, 20]} zoom={2} maxZoom={12}>
 *     <Geographies geography="/world-110m.json">…</Geographies>
 *   </ZoomableGroup>
 * </ComposableMap>
 */
const ZoomableGroup = forwardRef<SVGGElement, ZoomableGroupProps>(
  (
    {
      center = [0, 0],
      zoom = 1,
      minZoom = 1,
      maxZoom = 8,
      translateExtent,
      filterZoomEvent,
      onMoveStart,
      onMove,
      onMoveEnd,
      className = "",
      children,
      ...restProps
    },
    ref
  ) => {
    const { width, height } = useMapContext()

    const { mapRef, transformString, position } = useZoomPan({
      center,
      filterZoomEvent,
      onMoveStart,
      onMove,
      onMoveEnd,
      scaleExtent: [minZoom, maxZoom],
      translateExtent,
      zoom,
    })

    return React.createElement(
      ZoomPanProvider,
      {
        value: { x: position.x, y: position.y, k: position.k, transformString },
      },
      React.createElement(
        "g",
        { ref: mapRef },
        React.createElement("rect", { width, height, fill: "transparent" }),
        React.createElement(
          "g",
          {
            ref,
            transform: transformString,
            className: `rsm-zoomable-group ${className}`,
            ...restProps,
          },
          children
        )
      )
    )
  }
)

ZoomableGroup.displayName = "ZoomableGroup"

export default ZoomableGroup
