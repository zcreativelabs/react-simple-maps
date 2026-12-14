import React, { memo, forwardRef } from "react"
import type { GeographyProps } from "../types"

const GeographyBase = forwardRef<SVGPathElement, GeographyProps>(
  ({ geography, className = "", ...restProps }, ref) => {
    return React.createElement("path", {
      ref,
      tabIndex: 0,
      className: `rsm-geography ${className}`,
      d: geography.svgPath,
      ...restProps,
    })
  }
)

GeographyBase.displayName = "Geography"

/**
 * Renders one feature from `Geographies` as a `<path>`. All SVG path props
 * (`fill`, `stroke`, `style`, event handlers, …) are passed through, so use
 * them for styling and interaction, e.g. hover colors or `onClick`.
 *
 * Focusable by default (`tabIndex={0}`); pass `tabIndex={-1}` to opt out.
 * Memoized, so stable props avoid re-rendering every feature.
 */
const Geography = memo(GeographyBase)

export default Geography
