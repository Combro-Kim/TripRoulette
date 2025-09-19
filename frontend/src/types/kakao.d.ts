// 전역 타입 선언 (모듈 아님: import/export 금지)

declare namespace kakao {
    namespace maps {
        function load(cb: () => void): void;

        namespace event {
            function addListener(target: object, type: string, handler: (...args: unknown[]) => void): void;
            function removeListener(target: object, type: string, handler: (...args: unknown[]) => void): void;
        }

        class LatLng {
            constructor(lat: number, lng: number);
            getLat(): number;
            getLng(): number;
        }

        class LatLngBounds {
            constructor(sw?: LatLng, ne?: LatLng);
            extend(latlng: LatLng): void;
            getSouthWest(): LatLng;
            getNorthEast(): LatLng;
            contains(latlng: LatLng): boolean;
            // ✅ 추가: 코드에서 사용 (SDK에도 존재)
            isEmpty(): boolean;
        }

        interface MapOptions {
            center: LatLng;
            level?: number;   // 작을수록 확대
            draggable?: boolean;
            // (선택) 필요하면 더 추가 가능: disableDoubleClickZoom?: boolean; 등
        }

        class Map {
            constructor(container: HTMLElement, options: MapOptions);
            setCenter(latlng: LatLng): void;
            getCenter(): LatLng;
            setLevel(level: number, options?: { anchor?: LatLng }): void;
            getLevel(): number;
            relayout(): void;
            setBounds(bounds: LatLngBounds): void;
            // ✅ 추가: 지도 고정용
            setDraggable(draggable: boolean): void;
            setZoomable(zoomable: boolean): void;
        }

        interface PolygonOptions {
            map?: Map | null;
            // ✅ 보완: 단일 외곽만 쓰는 경우도 허용
            path: LatLng[] | LatLng[][];
            strokeWeight?: number;
            strokeColor?: string;
            strokeOpacity?: number;
            strokeStyle?: "solid" | "dash" | "dot";
            fillColor?: string;
            fillOpacity?: number;
        }
        class Polygon {
            constructor(options: PolygonOptions);
            setMap(map: Map | null): void;
            getPath(): LatLng[][]; // 외곽+홀 기준으로 반환
            setOptions(options: Partial<PolygonOptions>): void;
        }

        interface MarkerOptions {
            position: LatLng;
            map?: Map | null;
        }
        class Marker {
            constructor(options: MarkerOptions);
            setMap(map: Map | null): void;
            setPosition(position: LatLng): void;
        }

        interface CustomOverlayOptions {
            map?: Map | null;
            position: LatLng;
            content: string | HTMLElement;
            xAnchor?: number;
            yAnchor?: number;
        }
        class CustomOverlay {
            constructor(options: CustomOverlayOptions);
            setMap(map: Map | null): void;
            setPosition(pos: LatLng): void;
            setContent(content: string | HTMLElement): void;
        }
    }
}

// window 전역에도 노출
interface Window {
    kakao: typeof kakao;
}
