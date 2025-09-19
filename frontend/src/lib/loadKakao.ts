// loadKakao.ts
const SCRIPT_ID = "kakao-maps-sdk";
let kakaoLoadPromise: Promise<void> | null = null;

/**
 * Kakao Maps JS SDK를 단 한 번만 로드하는 공용 로더
 */
export function loadKakaoSdk(appKey: string, libraries = "services,drawing") {
    if (!appKey) return Promise.reject(new Error("Missing Kakao appKey"));
    if (typeof window === "undefined") return Promise.resolve();

    // 이미 진행/완료된 로드가 있으면 같은 Promise 재사용
    if (kakaoLoadPromise) return kakaoLoadPromise;

    kakaoLoadPromise = new Promise<void>((resolve, reject) => {
        // 전역에 kakao.maps 가 이미 있으면 autoload만 호출
        if (window.kakao?.maps) {
            window.kakao.maps.load(() => resolve());
            return;
        }

        const onLoad = () => {
            if (!window.kakao?.maps) {
                reject(new Error("kakao.maps undefined after script load"));
                return;
            }
            window.kakao.maps.load(() => resolve());
        };
        const onError = () => reject(new Error("Failed to load Kakao Maps SDK"));

        let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
        if (!script) {
            script = document.createElement("script");
            script.id = SCRIPT_ID;
            script.async = true;
            script.src =
                `https://dapi.kakao.com/v2/maps/sdk.js` +
                `?appkey=${appKey}&autoload=false&libraries=${libraries}`;
            script.addEventListener("load", onLoad);
            script.addEventListener("error", onError);
            document.head.appendChild(script);
        } else {
            script.addEventListener("load", onLoad, { once: true });
            script.addEventListener("error", onError, { once: true });
        }
    });

    return kakaoLoadPromise;
}
