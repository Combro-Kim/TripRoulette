// src/components/KoreaMapSwitcher.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { loadKakaoSdk } from "../lib/loadKakao";

type PolygonGeom = { type: "Polygon"; coordinates: number[][][] };
type MultiPolygonGeom = { type: "MultiPolygon"; coordinates: number[][][][] };
type Geometry = PolygonGeom | MultiPolygonGeom;
type Feature = { type: "Feature"; geometry: Geometry; properties: Record<string, unknown> };
type FeatureCollection = { type: "FeatureCollection"; features: Feature[] };

function ringToLatLng(ring: number[][]): kakao.maps.LatLng[] {
    return ring.map(([lng, lat]) => new kakao.maps.LatLng(lat, lng));
}
function geomToPolygons(geom: Geometry): kakao.maps.LatLng[][][] {
    if (geom.type === "Polygon") return [(geom.coordinates as number[][][]).map(ringToLatLng)];
    return (geom.coordinates as number[][][][]).map((poly) => poly.map(ringToLatLng));
}

// 라벨용 이름 추측(데이터 키가 제각각일 수 있음)
function guessName(props: Record<string, unknown>): string {
    const tryKeys = [
        "SIG_KOR_NM", "SGG_KOR_NM", "SIG_NM", "SIG_KOR",
        "CTP_KOR_NM", "CTPRVN_NM", "name"
    ];
    for (const k of tryKeys) {
        const v = props[k];
        if (typeof v === "string" && v.trim()) return v;
    }
    for (const [k, v] of Object.entries(props)) {
        if (typeof v === "string" && /NM|NAME/i.test(k) && v.trim()) return v;
    }
    return "";
}

export default function KoreaMapSwitcher({
                                             apiKey,
                                             height = 480,
                                         }: {
    apiKey: string;
    height?: number;
}) {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const mapRef = useRef<kakao.maps.Map | null>(null);

    const [selectedSido, setSelectedSido] = useState<{ code: string; name: string } | null>(null);

    const polysRef = useRef<kakao.maps.Polygon[]>([]);
    const labelsRef = useRef<kakao.maps.CustomOverlay[]>([]);

    // 현재 모드에서 "고정할 줌 레벨"
    const fixedLevelRef = useRef<number | null>(null);
    // 🔑 setBounds 중에는 줌 고정을 잠시 끕니다
    const suppressLockRef = useRef(false);

    useEffect(() => {
        let disposed = false;

        (async () => {
            if (!apiKey) {
                console.error("[KoreaMapSwitcher] Missing Kakao app key prop.");
                return;
            }
            await loadKakaoSdk(apiKey);
            if (disposed || !containerRef.current) return;

            const map = new kakao.maps.Map(containerRef.current, {
                center: new kakao.maps.LatLng(36.5, 127.8),
                level: 12, // 초기 임시값(곧 setBounds로 맞춤)
                draggable: false,
            });
            map.setDraggable(false);
            map.setZoomable(false);
            mapRef.current = map;

            kakao.maps.event.addListener(map, "zoom_changed", () => {
                if (suppressLockRef.current) return; // ← fit 중이면 스킵
                const target = fixedLevelRef.current;
                if (target != null && map.getLevel() !== target) map.setLevel(target);
            });

            const onTiles = () => {
                kakao.maps.event.removeListener(map, "tilesloaded", onTiles);
                drawSidoLayer();
            };
            kakao.maps.event.addListener(map, "tilesloaded", onTiles);
        })();

        return () => {
            disposed = true;
            clearOverlays();
            mapRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [apiKey]);

    // ===== helpers =====
    function clearOverlays() {
        polysRef.current.forEach((p) => p.setMap(null));
        labelsRef.current.forEach((l) => l.setMap(null));
        polysRef.current = [];
        labelsRef.current = [];
    }

    // setBounds → 새 레벨 고정 (줌 고정 일시 해제)
    function fitAndLock(bounds: kakao.maps.LatLngBounds) {
        const map = mapRef.current!;
        suppressLockRef.current = true;
        map.setBounds(bounds);
        // setBounds가 zoom_changed를 트리거하므로, 다음 틱에서 고정 레벨 갱신
        requestAnimationFrame(() => {
            fixedLevelRef.current = map.getLevel();
            suppressLockRef.current = false;
        });
    }

    async function drawSidoLayer() {
        if (!mapRef.current) return;
        clearOverlays();

        const res = await fetch("/geo/sido.json");
        const sido: FeatureCollection = await res.json();

        const map = mapRef.current;
        const bounds = new kakao.maps.LatLngBounds();

        for (const f of sido.features) {
            const polygons = geomToPolygons(f.geometry);
            for (const rings of polygons) {
                const poly = new kakao.maps.Polygon({
                    path: rings,
                    strokeWeight: 1.5,
                    strokeColor: "#1f2937",
                    strokeOpacity: 0.85,
                    fillColor: "#3A7AFE",
                    fillOpacity: 0.35,
                });
                poly.setMap(map);
                polysRef.current.push(poly);

                for (const ring of rings) for (const p of ring) bounds.extend(p);

                const codeRaw =
                    (f.properties["CTPRVN_CD"] ??
                        f.properties["SIDO_CD"] ??
                        f.properties["SIG_CD"]) as string | number | undefined;
                const name = guessName(f.properties);
                const code = codeRaw ? String(codeRaw).slice(0, 2) : "";

                kakao.maps.event.addListener(poly, "click", () => {
                    if (!code) return;
                    setSelectedSido({ code, name });
                    drawSigLayer(code);
                });

                kakao.maps.event.addListener(poly, "mouseover", () =>
                    poly.setOptions({ fillOpacity: 0.5 })
                );
                kakao.maps.event.addListener(poly, "mouseout", () =>
                    poly.setOptions({ fillOpacity: 0.35 })
                );
            }
        }

        if (!bounds.isEmpty()) fitAndLock(bounds); // ← 전국 보기 맞추고 그 레벨을 고정
    }

    async function drawSigLayer(sido2: string) {
        if (!mapRef.current) return;
        clearOverlays();

        const res = await fetch("/geo/sig.json");
        const sig: FeatureCollection = await res.json();

        const wanted = sig.features.filter((f) => {
            const cd = f.properties["SIG_CD"] ?? f.properties["SGG_CD"] ?? f.properties["code"];
            return cd && String(cd).startsWith(sido2);
        });

        const map = mapRef.current;
        const bounds = new kakao.maps.LatLngBounds();

        for (const f of wanted) {
            const polygons = geomToPolygons(f.geometry);
            for (const rings of polygons) {
                const poly = new kakao.maps.Polygon({
                    path: rings,
                    strokeWeight: 1.5,
                    strokeColor: "#065f46",
                    strokeOpacity: 0.85,
                    fillColor: "#10B981",
                    fillOpacity: 0.28,
                });
                poly.setMap(map);
                polysRef.current.push(poly);

                for (const ring of rings) for (const p of ring) bounds.extend(p);
            }

            // 라벨
            const firstRing = polygons[0]?.[0];
            if (firstRing?.length) {
                const mid = firstRing[Math.floor(firstRing.length / 2)];
                const nm = guessName(f.properties);
                const label = new kakao.maps.CustomOverlay({
                    map,
                    position: mid,
                    content: `
    <div style="
      padding:2px 6px;
      border-radius:6px;
      background:rgba(255,255,255,.95); 
      border:1px solid #9ca3af;
      font-size:12px;
      color:#111827;              /* ← 글자색 지정 */
      font-weight:600;
      white-space:nowrap;
      box-shadow:0 1px 2px rgba(0,0,0,.08);
      text-shadow:0 1px 0 rgba(255,255,255,.6); /* 배경과 겹칠 때 가독성 ↑ */
    ">
      ${nm}
    </div>`,
                    yAnchor: 1.1,
                });
                labelsRef.current.push(label);
            }
        }

        if (!bounds.isEmpty()) fitAndLock(bounds); // ← 선택 시/도로 맞추고 그 레벨을 고정
    }

    function backToMain() {
        setSelectedSido(null);
        drawSidoLayer();
    }

    return (
        <div className="relative">
            {selectedSido && (
                <div className="absolute z-10 left-3 top-3">
                    <button
                        onClick={backToMain}
                        className="px-3 py-2 rounded-md bg-white/90 hover:bg-white shadow border text-sm font-medium"
                    >
                        ← 뒤로가기 (전국 보기)
                    </button>
                </div>
            )}

            {selectedSido && (
                <div className="absolute z-10 right-3 top-3">
          <span className="px-3 py-2 rounded-md bg-emerald-600 text-white text-sm shadow">
            {selectedSido.name || `${selectedSido.code} 지역`}
          </span>
                </div>
            )}

            <div
                ref={containerRef}
                style={{ width: "100%", height }}
                className="rounded-lg overflow-hidden border"
                aria-label="대한민국 지도"
            />
        </div>
    );
}
