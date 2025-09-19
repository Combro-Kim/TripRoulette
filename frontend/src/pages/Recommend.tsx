"use client";
import { useNavigate } from "react-router-dom";

export default function RecommendPage() {
    const navigate = useNavigate();
    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
            <header className="bg-white shadow-sm border-b">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <h1 className="text-3xl font-bold">여행지 추천</h1>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <p className="text-gray-700 mb-6">여기서 추천 결과를 보여주면 됩니다.</p>
                <button
                    onClick={() => navigate("/")}
                    className="px-4 py-2 rounded-md bg-white/90 hover:bg-white shadow border text-sm font-medium"
                >
                    ← 홈으로
                </button>
            </main>
        </div>
    );
}
