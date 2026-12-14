import React, { createContext, useContext, ReactNode } from "react"
import type { ZoomPanContextType, ZoomPanProviderProps } from "../types"

/**
 * React context holding the current zoom/pan transform. Prefer
 * `useZoomPanContext()`, which throws a clear error outside a provider.
 */
export const ZoomPanContext = createContext<ZoomPanContextType | undefined>(
  undefined
)

const defaultValue: ZoomPanContextType = {
  x: 0,
  y: 0,
  k: 1,
  transformString: "translate(0 0) scale(1)",
}

/**
 * Provides a zoom/pan transform to its children. `ZoomableGroup` renders one
 * automatically; use it directly only with `useZoomPan` in a custom zoomable
 * component. Without a `value`, it provides the identity transform
 * (`x: 0, y: 0, k: 1`).
 */
const ZoomPanProvider = ({
  value = defaultValue,
  children,
}: ZoomPanProviderProps) => {
  return React.createElement(ZoomPanContext.Provider, { value }, children)
}

/**
 * Returns the current zoom/pan transform (`x`, `y`, `k` and
 * `transformString`). Use it inside `ZoomableGroup`, e.g. to keep markers the
 * same size at every zoom level with `r={4 / k}`.
 *
 * @throws If called outside `ZoomableGroup` or `ZoomPanProvider`.
 */
const useZoomPanContext = (): ZoomPanContextType => {
  const context = useContext(ZoomPanContext)
  if (!context) {
    throw new Error("useZoomPanContext must be used within ZoomPanProvider")
  }
  return context
}

export { ZoomPanProvider, useZoomPanContext }
