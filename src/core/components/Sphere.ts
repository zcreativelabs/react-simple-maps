import React, { Fragment, memo, useMemo, forwardRef } from "react"
import { useMapContext } from "./MapProvider"
import type { SphereProps } from "../types"

const SphereBase = forwardRef<SVGPathElement, SphereProps>(
  (
    {
      id = "rsm-sphere",
      fill = "transparent",
      stroke = "currentcolor",
      className = "",
      ...restProps
    },
    ref
  ) => {
    const { path } = useMapContext()
    const spherePath = useMemo(() => path({ type: "Sphere" }), [path])

    return React.createElement(
      Fragment,
      null,
      React.createElement(
        "defs",
        null,
        React.createElement(
          "clipPath",
          { id },
          React.createElement("path", { d: spherePath })
        )
      ),
      React.createElement("path", {
        ref,
        d: spherePath,
        fill,
        stroke,
        style: { pointerEvents: "none" },
        className: `rsm-sphere ${className}`,
        ...restProps,
      })
    )
  }
)

SphereBase.displayName = "Sphere"

/**
 * Draws the outline of the whole globe under the current projection, e.g.
 * as an ocean background (`fill`) or a frame (`stroke`). Ignores pointer
 * events.
 *
 * Also renders a `<clipPath>` with the sphere's shape, whose id is the `id`
 * prop (default `"rsm-sphere"`). Reference it to clip other content to the
 * globe. Memoized.
 */
const Sphere = memo(SphereBase)

export default Sphere
