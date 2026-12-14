import { useMemo, useState, useEffect } from "react"
import type { Feature, Geometry, MultiLineString } from "geojson"
import { useMapContext } from "../components/MapProvider"
import {
  fetchGeographies,
  getFeatures,
  getMesh,
  prepareFeatures,
  isString,
  prepareMesh,
} from "../utils"
import type { UseGeographiesProps, UseGeographiesReturn } from "../types"

interface GeographiesOutput {
  geographies?: Feature<Geometry>[]
  mesh?: { outline: MultiLineString; borders: MultiLineString } | null
}

/**
 * Loads geographic data and returns it ready to render. This is the hook
 * behind `Geographies`; use it to render features without the wrapping `<g>`
 * or to read them for other purposes.
 *
 * URLs are fetched on the client only, so `geographies` is empty during
 * server rendering and until the request completes. A failed fetch is logged
 * to the console and leaves the previous result in place (empty on first load).
 *
 * @throws If called outside `ComposableMap` or `MapProvider`.
 */
export default function useGeographies({
  geography,
  parseGeographies,
}: UseGeographiesProps): UseGeographiesReturn {
  const { path } = useMapContext()
  const [output, setOutput] = useState<GeographiesOutput>({})

  const geographyKey = isString(geography)
    ? geography
    : JSON.stringify(geography)

  useEffect(() => {
    if (typeof window === "undefined") return

    if (!geography) return

    // Set by the cleanup when geography or parseGeographies changes (or on
    // unmount), so a slower earlier response can't overwrite a newer one.
    let ignore = false

    if (isString(geography)) {
      fetchGeographies(geography).then((geos) => {
        if (geos && !ignore) {
          setOutput({
            geographies: getFeatures(geos, parseGeographies),
            mesh: getMesh(geos),
          })
        }
      })
    } else {
      setOutput({
        geographies: getFeatures(geography, parseGeographies),
        mesh: getMesh(geography),
      })
    }

    return () => {
      ignore = true
    }
    // geography is intentionally omitted: it is compared by content via
    // geographyKey below, since callers routinely pass a fresh array or
    // object literal on every render (e.g. `geography={[a, b]}` in JSX),
    // which would otherwise retrigger this effect and setOutput forever.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [geographyKey, parseGeographies])

  const { geographies, outline, borders } = useMemo(() => {
    const preparedMesh = prepareMesh(
      output.mesh?.outline,
      output.mesh?.borders,
      path
    )
    return {
      geographies: prepareFeatures(output.geographies, path),
      outline: preparedMesh.outline,
      borders: preparedMesh.borders,
    }
  }, [output, path])

  return { geographies, outline, borders }
}
