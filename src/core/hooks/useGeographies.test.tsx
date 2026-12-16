import React from "react"
import { renderToString } from "react-dom/server"
import { renderHook, waitFor, act } from "@testing-library/react"
import { describe, it, expect, vi, afterEach } from "vitest"
import useGeographies from "./useGeographies"
import { MapProvider } from "../components/MapProvider"
import { geoMercator } from "d3-geo"
import type { Feature, Geometry } from "geojson"

const mockFeatureCollection = {
  type: "FeatureCollection" as const,
  features: [
    {
      type: "Feature" as const,
      geometry: {
        type: "Polygon" as const,
        coordinates: [
          [
            [0, 0],
            [10, 0],
            [10, 10],
            [0, 10],
            [0, 0],
          ],
        ],
      },
      properties: { name: "Test Polygon" },
    },
    {
      type: "Feature" as const,
      geometry: {
        type: "Point" as const,
        coordinates: [5, 5],
      },
      properties: { name: "Test Point" },
    },
  ],
}

// Created once so the projection (and path) stay the same across rerenders.
const projection = geoMercator()

const wrapper = ({ children }: { children: React.ReactNode }) => (
  <MapProvider projection={projection} width={960} height={600}>
    {children}
  </MapProvider>
)

describe("useGeographies", () => {
  it("parses a feature collection", () => {
    const { result } = renderHook(
      () =>
        useGeographies({
          geography: mockFeatureCollection as any,
        }),
      { wrapper }
    )

    expect(result.current.geographies).toHaveLength(2)
    expect(result.current.geographies[0].properties?.name).toBe("Test Polygon")
    expect(result.current.geographies[1].properties?.name).toBe("Test Point")
  })

  it("generates svg paths for geographies", () => {
    const { result } = renderHook(
      () =>
        useGeographies({
          geography: mockFeatureCollection as any,
        }),
      { wrapper }
    )

    result.current.geographies.forEach((geo) => {
      expect(geo.svgPath).toBeDefined()
      expect(typeof geo.svgPath).toBe("string")
    })
  })

  it("assigns rsmKey to geographies", () => {
    const { result } = renderHook(
      () =>
        useGeographies({
          geography: mockFeatureCollection as any,
        }),
      { wrapper }
    )

    expect(result.current.geographies[0].rsmKey).toBeDefined()
    expect(result.current.geographies[1].rsmKey).toBeDefined()
    expect(result.current.geographies[0].rsmKey).not.toBe(
      result.current.geographies[1].rsmKey
    )
  })

  it("applies custom parseGeographies function", () => {
    const customParser = (features: Feature<Geometry>[]) =>
      features.filter((f) => f.geometry.type === "Polygon")

    const { result } = renderHook(
      () =>
        useGeographies({
          geography: mockFeatureCollection as any,
          parseGeographies: customParser,
        }),
      { wrapper }
    )

    expect(result.current.geographies).toHaveLength(1)
    expect(result.current.geographies[0].geometry.type).toBe("Polygon")
  })

  it("handles array of feature collections", () => {
    const { result } = renderHook(
      () =>
        useGeographies({
          geography: [
            mockFeatureCollection as any,
            mockFeatureCollection as any,
          ],
        }),
      { wrapper }
    )

    expect(result.current.geographies.length).toBeGreaterThan(0)
  })

  it("returns no geographies when geography is an empty string", () => {
    const { result } = renderHook(
      () => useGeographies({ geography: "" }),
      { wrapper }
    )

    expect(result.current.geographies).toEqual([])
  })

  it("caches result for same input", () => {
    const { result, rerender } = renderHook(
      ({ geo }) => useGeographies({ geography: geo }),
      {
        wrapper,
        initialProps: { geo: mockFeatureCollection as any },
      }
    )

    const firstResult = result.current.geographies

    rerender({ geo: mockFeatureCollection as any })
    const secondResult = result.current.geographies

    expect(firstResult).toEqual(secondResult)
  })

  it("returns object data on the first render, including on the server", () => {
    const Paths = () => {
      const { geographies } = useGeographies({
        geography: mockFeatureCollection as any,
      })
      return (
        <svg>
          {geographies.map((geo) => (
            <path key={geo.rsmKey} d={geo.svgPath ?? undefined} />
          ))}
        </svg>
      )
    }

    const html = renderToString(
      <MapProvider projection={geoMercator()} width={960} height={600}>
        <Paths />
      </MapProvider>
    )

    expect(html.match(/<path /g)).toHaveLength(2)
  })

  it("does not re-parse when passed a fresh but shallowly equal literal", () => {
    const parse = vi.fn((features: Feature<Geometry>[]) => features)
    const features = mockFeatureCollection.features

    const { result, rerender } = renderHook(
      () =>
        useGeographies({
          // A new object (and array) literal on every render, as in JSX.
          geography: { type: "FeatureCollection", features } as any,
          parseGeographies: parse,
        }),
      { wrapper }
    )
    const first = result.current.geographies

    rerender()
    rerender()

    expect(parse).toHaveBeenCalledTimes(1)
    expect(result.current.geographies).toBe(first)
  })

  it("does not re-parse a fresh array literal with the same elements", () => {
    const parse = vi.fn((features: Feature<Geometry>[]) => features)
    const [poly, point] = mockFeatureCollection.features

    const { rerender } = renderHook(
      () =>
        useGeographies({
          geography: [poly, point] as any,
          parseGeographies: parse,
        }),
      { wrapper }
    )

    rerender()
    rerender()

    expect(parse).toHaveBeenCalledTimes(1)
  })

  it("re-parses when the geography object changes", () => {
    const { result, rerender } = renderHook(
      ({ geo }) => useGeographies({ geography: geo }),
      { wrapper, initialProps: { geo: mockFeatureCollection as any } }
    )
    expect(result.current.geographies).toHaveLength(2)

    rerender({
      geo: {
        ...mockFeatureCollection,
        features: [mockFeatureCollection.features[0]],
      } as any,
    })

    expect(result.current.geographies).toHaveLength(1)
  })

  describe("fetching geography from a URL", () => {
    const geoUrl = "https://example.com/geo.json"

    afterEach(() => {
      vi.unstubAllGlobals()
    })

    it("fetches and parses a FeatureCollection from a URL string", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: () => Promise.resolve(mockFeatureCollection),
        })
      )

      const { result } = renderHook(
        () => useGeographies({ geography: geoUrl }),
        { wrapper }
      )

      await waitFor(() => {
        expect(result.current.geographies).toHaveLength(2)
      })

      expect(fetch).toHaveBeenCalledWith(geoUrl)
      expect(result.current.geographies[0].properties?.name).toBe(
        "Test Polygon"
      )
    })

    it("fetches and parses a TopoJSON Topology from a URL string", async () => {
      const mockTopology = {
        type: "Topology" as const,
        objects: {
          countries: {
            type: "GeometryCollection" as const,
            geometries: [
              {
                type: "Polygon" as const,
                arcs: [[0]],
                properties: { name: "Testland" },
              },
            ],
          },
        },
        arcs: [
          [
            [0, 0],
            [10, 0],
            [10, 10],
            [0, 10],
            [0, 0],
          ],
        ],
      }

      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: () => Promise.resolve(mockTopology),
        })
      )

      const customParser = (features: Feature<Geometry>[]) => features

      const { result } = renderHook(
        () => useGeographies({ geography: geoUrl, parseGeographies: customParser }),
        { wrapper }
      )

      await waitFor(() => {
        expect(result.current.geographies.length).toBeGreaterThan(0)
      })

      expect(result.current.geographies[0].properties?.name).toBe("Testland")
      expect(result.current.outline).toBeDefined()
      expect(result.current.borders).toBeDefined()
    })

    it("does not update geographies when the response is not ok", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: false,
          statusText: "Not Found",
          json: () => Promise.reject(new Error("should not be called")),
        })
      )
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {})

      const { result } = renderHook(
        () => useGeographies({ geography: geoUrl }),
        { wrapper }
      )

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled()
      })

      expect(result.current.geographies).toEqual([])

      consoleSpy.mockRestore()
    })

    it("ignores a slower stale response after the URL changes", async () => {
      const slowUrl = "https://example.com/slow.json"
      const fastUrl = "https://example.com/fast.json"
      const staleCollection = {
        ...mockFeatureCollection,
        features: [mockFeatureCollection.features[0]],
      }

      let resolveSlow!: (value: unknown) => void
      const fetchMock = vi.fn((url: string) =>
        url === slowUrl
          ? new Promise((resolve) => {
              resolveSlow = resolve
            })
          : Promise.resolve({
              ok: true,
              json: () => Promise.resolve(mockFeatureCollection),
            })
      )
      vi.stubGlobal("fetch", fetchMock)

      const { result, rerender } = renderHook(
        ({ url }) => useGeographies({ geography: url }),
        { wrapper, initialProps: { url: slowUrl } }
      )

      rerender({ url: fastUrl })

      await waitFor(() => {
        expect(result.current.geographies).toHaveLength(2)
      })

      await act(async () => {
        resolveSlow({
          ok: true,
          json: () => Promise.resolve(staleCollection),
        })
      })

      expect(result.current.geographies).toHaveLength(2)
    })

    it("does not refetch when parseGeographies is a new function on every render", async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockFeatureCollection),
      })
      vi.stubGlobal("fetch", fetchMock)

      const { result, rerender } = renderHook(
        () =>
          useGeographies({
            geography: geoUrl,
            parseGeographies: (features) =>
              features.filter((f) => f.geometry.type === "Polygon"),
          }),
        { wrapper }
      )

      await waitFor(() => {
        expect(result.current.geographies).toHaveLength(1)
      })

      rerender()
      rerender()

      expect(fetchMock).toHaveBeenCalledTimes(1)
      expect(result.current.geographies).toHaveLength(1)
    })

    it("keeps the previous result when a new URL fails to load", async () => {
      const badUrl = "https://example.com/missing.json"
      vi.stubGlobal(
        "fetch",
        vi.fn((url: string) =>
          Promise.resolve(
            url === badUrl
              ? { ok: false, statusText: "Not Found" }
              : { ok: true, json: () => Promise.resolve(mockFeatureCollection) }
          )
        )
      )
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {})

      const { result, rerender } = renderHook(
        ({ url }) => useGeographies({ geography: url }),
        { wrapper, initialProps: { url: geoUrl } }
      )
      await waitFor(() => {
        expect(result.current.geographies).toHaveLength(2)
      })

      rerender({ url: badUrl })
      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled()
      })

      expect(result.current.geographies).toHaveLength(2)
      consoleSpy.mockRestore()
    })

    it("shows object data immediately after switching from a URL", async () => {
      vi.stubGlobal(
        "fetch",
        vi.fn().mockResolvedValue({
          ok: true,
          json: () => Promise.resolve(mockFeatureCollection),
        })
      )

      const { result, rerender } = renderHook(
        ({ geo }) => useGeographies({ geography: geo }),
        { wrapper, initialProps: { geo: geoUrl as any } }
      )
      await waitFor(() => {
        expect(result.current.geographies).toHaveLength(2)
      })

      rerender({
        geo: {
          ...mockFeatureCollection,
          features: [mockFeatureCollection.features[0]],
        } as any,
      })

      expect(result.current.geographies).toHaveLength(1)
    })

    it("does not refetch when rerendered with the same URL", async () => {
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(mockFeatureCollection),
      })
      vi.stubGlobal("fetch", fetchMock)

      const { result, rerender } = renderHook(
        () => useGeographies({ geography: geoUrl }),
        { wrapper }
      )

      await waitFor(() => {
        expect(result.current.geographies).toHaveLength(2)
      })

      rerender()
      rerender()

      expect(fetchMock).toHaveBeenCalledTimes(1)
    })
  })
})
