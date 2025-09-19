"use client";
import { useNavigate } from "react-router-dom";
import KoreaMapSwitcher from "../components/KoreaMapSwitcher";

export default function HomePage() {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="text-center">
                        <h1 className="text-4xl font-bold text-gray-900 mb-2">🇰🇷 한국 여행지 추천</h1>
                        <p className="text-lg text-gray-600">AI가 추천하는 대한민국의 아름다운 여행지를 발견해보세요</p>
                    </div>
                </div>
            </header>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <section className="bg-white rounded-lg shadow-lg p-6">
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-900">대한민국 지도</h2>
                            <p className="text-gray-600">시/도를 클릭하면 해당 지역의 시군구를 한 화면에서 볼 수 있어요</p>
                        </div>
                    </div>

                    <div className="relative bg-blue-50 rounded-lg border border-blue-200 overflow-hidden">
                        <div className="h-[420px] sm:h-[520px]">
                            <KoreaMapSwitcher
                                apiKey={import.meta.env.VITE_KAKAO_APP_KEY as string}
                                height={520}
                            />
                        </div>
                    </div>

                    <div className="text-center mt-8">
                        <button
                            onClick={() => navigate("/recommend")}
                            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-4 px-8 text-lg transition-all duration-200 hover:scale-105 shadow-lg rounded-md"
                        >
                            <span role="img" aria-label="shuffle">🔀</span>
                            여행지 추천을 받아보세요
                        </button>
                    </div>
                </section>
            </main>
        </div>
    );
}
