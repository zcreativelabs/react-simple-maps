import { useMemo, useState, useEffect, useRef } from "react"
import type { GeoJsonObject } from "geojson"
import { useMapContext } from "../components/MapProvider"
import {
  fetchGeographies,
  getFeatures,
  getMesh,
  prepareFeatures,
  isString,
  prepareMesh,
  shallowEqual,
} from "../utils"
import type {
  FetchResult,
  UseGeographiesProps,
  UseGeographiesReturn,
} from "../types"

type RawGeography = FetchResult | GeoJsonObject | GeoJsonObject[]

/**
 * Returns the previous value while the new one is shallowly equal to it, so a
 * fresh `[a, b]` or `{ type, features }` literal on every render keeps the
 * same identity and doesn't trigger a re-parse.
 */
function useShallowStable<T>(value: T): T {
  const ref = useRef(value)
  if (!shallowEqual(ref.current, value)) ref.current = value
  return ref.current
}

/**
 * Loads geographic data and returns it ready to render. This is the hook
 * behind `Geographies`; use it to render features without the wrapping `<g>`
 * or to read them for other purposes.
 *
 * GeoJSON or TopoJSON passed as an object is available on the first render,
 * including during server rendering. URLs are fetched on the client only, so
 * their `geographies` are empty during server rendering and until the request
 * completes. When the URL changes, the previous result stays until the new one
 * arrives. A failed fetch is logged to the console and leaves the previous
 * result in place (empty on first load).
 *
 * @throws If called outside `ComposableMap` or `MapProvider`.
 */
export default function useGeographies({
  geography,
  parseGeographies,
}: UseGeographiesProps): UseGeographiesReturn {
  const { path } = useMapContext()
  const geo = useShallowStable(geography)

  // Fetching depends only on the URL, so a new parseGeographies function on
  // every render re-parses the data but never downloads it again.
  const [fetched, setFetched] = useState<{
    url: string
    data: FetchResult
  } | null>(null)

  useEffect(() => {
    if (!isString(geo) || !geo) return

    // Set by the cleanup when the URL changes (or on unmount), so a slower
    // earlier response can't overwrite a newer one.
    let ignore = false

    fetchGeographies(geo).then((data) => {
      if (data && !ignore) setFetched({ url: geo, data })
    })

    return () => {
      ignore = true
    }
  }, [geo])

  const current: RawGeography | undefined = isString(geo)
    ? fetched?.url === geo
      ? fetched.data
      : undefined
    : geo

  // Until a URL has loaded (or after it failed, or for an empty string), keep
  // showing the last data that was rendered.
  const lastRaw = useRef<RawGeography | undefined>(undefined)
  const raw = current ?? lastRaw.current
  useEffect(() => {
    lastRaw.current = raw
  })

  const features = useMemo(
    () => (raw ? getFeatures(raw, parseGeographies) : undefined),
    [raw, parseGeographies]
  )
  const mesh = useMemo(() => (raw ? getMesh(raw) : null), [raw])

  const geographies = useMemo(
    () => prepareFeatures(features, path),
    [features, path]
  )
  const { outline, borders } = useMemo(
    () => prepareMesh(mesh?.outline, mesh?.borders, path),
    [mesh, path]
  )

  return { geographies, outline, borders }
}
