import "./index.css";
import KoreaMapSwitcher from "./components/KoreaMapSwitcher";

export default function App() {
    // .env 에서 VITE_KAKAO_APP_KEY 읽기 (Vite 규칙)
    const apiKey = import.meta.env.VITE_KAKAO_APP_KEY as string | undefined;

    // 디버그용(선택): 키 마스킹 출력
    const masked =
        apiKey && apiKey.length >= 8
            ? `${apiKey.slice(0, 4)}****${apiKey.slice(-4)}`
            : "NO_KEY";

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
            {/* Header */}
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="text-center">
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">🇰🇷 한국 여행지 지도</h1>
                        <p className="text-lg text-gray-600">
                            시/도를 클릭하면 해당 지역의 시군구를 한 화면에서 고정 뷰로 보여줍니다
                        </p>
                        <p className="mt-2 text-xs text-gray-400">env key: {masked}</p>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="bg-white rounded-lg shadow-lg p-6">
                    {/* 👉 한 화면에서 시/도 ↔ 시군구 전환 (지도 고정) */}
                    <KoreaMapSwitcher apiKey={apiKey ?? ""} height={480} />
                </div>
            </main>
        </div>
    );
}
