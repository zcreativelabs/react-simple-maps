import { ReactNode, SVGProps } from "react"
import type { D3ZoomEvent } from "d3-zoom"

/** The raw d3-zoom event passed as the second argument to the move callbacks. */
export type ZoomGestureEvent = D3ZoomEvent<SVGGElement, unknown>

/**
 * Value provided by `ZoomableGroup` and read with `useZoomPanContext()`, e.g.
 * to scale marker sizes inversely with zoom (`r={4 / k}`).
 */
export interface ZoomPanContextType {
  x: number
  y: number
  k: number
  transformString: string
}

export interface ZoomPanValue {
  x: number
  y: number
  k: number
  transformString: string
}

export type ZoomPanPosition = {
  x: number
  y: number
  k: number
  dragging?: Event | null
}

/**
 * First argument to the `onMoveStart`, `onMove` and `onMoveEnd` callbacks.
 * These fire for user gestures only, not when `center` or `zoom` props change.
 *
 * - `onMoveStart` and `onMoveEnd` receive `coordinates` and `zoom`.
 * - `onMove` receives `x`, `y`, `zoom` and `dragging`.
 */
export interface ZoomPanCallbackProps {
  /**
   * Geographic point at the center of the view, as `[longitude, latitude]`.
   * Set in `onMoveStart` and `onMoveEnd`. Undefined if the projection can't
   * invert that point.
   */
  coordinates?: [number, number]
  /** Current zoom level (scale factor `k`). */
  zoom?: number
  /** Current x translation in SVG units. Set in `onMove` only. */
  x?: number
  /** Current y translation in SVG units. Set in `onMove` only. */
  y?: number
  /** The DOM event driving the gesture (mouse, wheel or touch). Set in `onMove` only. */
  dragging?: Event | null
}

/**
 * Options for `useZoomPan`, the hook behind `ZoomableGroup`. It must be
 * called inside a `ComposableMap` or `MapProvider`.
 */
export interface UseZoomPanProps {
  /**
   * Geographic point to center the view on, as `[longitude, latitude]`.
   *
   * @defaultValue [0, 0]
   */
  center?: [number, number]
  /** @defaultValue 1 */
  zoom?: number
  /**
   * Pan bounds in SVG units, as `[[x0, y0], [x1, y1]]`.
   *
   * @defaultValue unbounded
   */
  translateExtent?: Array<[number, number]>
  /**
   * Allowed zoom range as `[min, max]`.
   *
   * @defaultValue [1, 8]
   */
  scaleExtent?: [number, number]
  filterZoomEvent?: (event: Event) => boolean
  onMoveStart?: (props: ZoomPanCallbackProps, event: ZoomGestureEvent) => void
  onMove?: (props: ZoomPanCallbackProps, event: ZoomGestureEvent) => void
  onMoveEnd?: (props: ZoomPanCallbackProps, event: ZoomGestureEvent) => void
}

/** Returned by `useZoomPan`. */
export interface UseZoomPanReturn {
  /** Attach to the `<g>` that should receive zoom and pan gestures. */
  mapRef: React.MutableRefObject<SVGGElement | null>
  /** Current transform, plus the event driving an active gesture. */
  position: ZoomPanPosition
  /** SVG `transform` attribute value for the zoomed content. */
  transformString: string
}

/**
 * Props for `ZoomableGroup`, which adds mouse, wheel and touch zoom/pan to its
 * children. Import it from `react-simple-maps` or `react-simple-maps/zoom`,
 * and place it inside `ComposableMap`.
 *
 * `center` and `zoom` can be controlled: update them (e.g. from `onMoveEnd`)
 * to move the map programmatically.
 *
 * @example
 * const [center, setCenter] = useState<[number, number]>([0, 0])
 * const [zoom, setZoom] = useState(1)
 * <ZoomableGroup
 *   center={center}
 *   zoom={zoom}
 *   onMoveEnd={({ coordinates, zoom }) => {
 *     if (coordinates) setCenter(coordinates)
 *     if (zoom) setZoom(zoom)
 *   }}
 * >
 *   …
 * </ZoomableGroup>
 */
export interface ZoomableGroupProps extends SVGProps<SVGGElement> {
  /**
   * Geographic point to center the view on, as `[longitude, latitude]`.
   *
   * @defaultValue [0, 0]
   */
  center?: [number, number]
  /** @defaultValue 1 */
  zoom?: number
  /** @defaultValue 1 */
  minZoom?: number
  /** @defaultValue 8 */
  maxZoom?: number
  /**
   * Pan bounds in SVG units, as `[[x0, y0], [x1, y1]]`. Use
   * `[[0, 0], [width, height]]` to keep the map from being dragged out of view.
   *
   * @defaultValue unbounded
   */
  translateExtent?: Array<[number, number]>
  /**
   * Return `false` to ignore an input event. Replaces the built-in filter,
   * which allows wheel zoom and primary-button drag and blocks
   * ctrl+click.
   */
  filterZoomEvent?: (event: Event) => boolean
  /** Called when a zoom or pan gesture starts. Receives `coordinates` and `zoom`. */
  onMoveStart?: (props: ZoomPanCallbackProps, event: ZoomGestureEvent) => void
  /** Called on every frame of a gesture. Receives `x`, `y`, `zoom` and `dragging`. */
  onMove?: (props: ZoomPanCallbackProps, event: ZoomGestureEvent) => void
  /** Called when a gesture ends. Receives `coordinates` and `zoom`. */
  onMoveEnd?: (props: ZoomPanCallbackProps, event: ZoomGestureEvent) => void
  /** Added to the `<g>` after the built-in `rsm-zoomable-group` class. */
  className?: string
  children?: ReactNode
}

export interface ZoomPanProviderProps {
  value?: ZoomPanValue
  children?: ReactNode
}
