"use client";

import { useState, useEffect, useCallback } from "react";

interface Ability {
  name: string;
  description: string;
  icon: string;
}

interface PowerResult {
  powerLevel: number;
  title: string;
  abilities: Ability[];
  analysis: string;
  weakness: string;
  compatibleFighter: string;
  battleCry: string;
}

export default function Home() {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PowerResult | null>(null);
  const [displayedPower, setDisplayedPower] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [particles, setParticles] = useState<{ id: number; x: number; y: number; delay: number }[]>([]);

  // Generate floating particles
  useEffect(() => {
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
    }));
    setParticles(newParticles);
  }, []);

  // Animate power level counting
  useEffect(() => {
    if (result && showResult) {
      const target = result.powerLevel;
      const duration = 2000;
      const steps = 60;
      const increment = target / steps;
      let current = 0;
      let step = 0;

      const timer = setInterval(() => {
        step++;
        current = Math.min(Math.floor(increment * step), target);
        setDisplayedPower(current);

        if (step >= steps) {
          clearInterval(timer);
          setDisplayedPower(target);
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [result, showResult]);

  const measurePower = async () => {
    if (!name.trim() || !birthDate) return;

    setLoading(true);
    setResult(null);
    setShowResult(false);
    setDisplayedPower(0);

    try {
      const response = await fetch("/api/measure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), birthDate }),
      });

      if (!response.ok) throw new Error("측정 실패");

      const data = await response.json();
      setResult(data);

      // Delay showing result for dramatic effect
      setTimeout(() => setShowResult(true), 500);
    } catch (error) {
      console.error(error);
      alert("전투력 측정 중 오류가 발생했습니다!");
    } finally {
      setLoading(false);
    }
  };

  const getPowerClass = (power: number) => {
    if (power >= 100000000) return "power-legendary";
    if (power >= 9000) return "power-over9000";
    if (power >= 5000) return "power-high";
    if (power >= 1000) return "power-mid";
    return "power-low";
  };

  const formatPower = (power: number) => {
    return power.toLocaleString();
  };

  const shareResult = useCallback(async () => {
    if (!result) return;

    const shareText = `🔥 나의 전투력: ${formatPower(result.powerLevel)}!\n\n칭호: ${result.title}\n전투 함성: "${result.battleCry}"\n\n특수능력:\n${result.abilities.map((a) => `${a.icon} ${a.name}`).join("\n")}\n\n나도 측정하기 👉`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "나의 전투력 측정 결과",
          text: shareText,
          url: window.location.href,
        });
      } catch {
        copyToClipboard(shareText);
      }
    } else {
      copyToClipboard(shareText);
    }
  }, [result]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text + " " + window.location.href);
    alert("결과가 복사되었습니다! 친구에게 공유해보세요 🔥");
  };

  const reset = () => {
    setResult(null);
    setShowResult(false);
    setDisplayedPower(0);
  };

  return (
    <main className="min-h-screen scouter-grid relative overflow-hidden">
      {/* Floating particles */}
      {particles.map((p) => (
        <div
          key={p.id}
          className="energy-particle animate-float"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            animationDelay: `${p.delay}s`,
            opacity: 0.5,
          }}
        />
      ))}

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <h1
            className="text-4xl md:text-6xl font-bold mb-2 scouter-text"
            style={{ fontFamily: "'Black Han Sans', sans-serif" }}
          >
            전투력 측정기
          </h1>
          <p className="text-green-400/70 text-lg">SCOUTER v9.0.0.1</p>
        </div>

        {!showResult ? (
          /* Input Form */
          <div className="max-w-md mx-auto">
            <div className="power-level-display p-8 mb-6">
              <div className="text-center mb-6">
                <div className="inline-block p-4 rounded-full border-2 border-green-500/50 mb-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center animate-pulse">
                    <span className="text-3xl">📡</span>
                  </div>
                </div>
                <p className="scouter-text text-sm">대상 정보를 입력하세요</p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-green-400 text-sm mb-2">
                    이름 (NAME)
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="홍길동"
                    className="input-field w-full"
                    disabled={loading}
                  />
                </div>

                <div>
                  <label className="block text-green-400 text-sm mb-2">
                    생년월일 (BIRTH DATE)
                  </label>
                  <input
                    type="date"
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="input-field w-full"
                    disabled={loading}
                  />
                </div>

                <button
                  onClick={measurePower}
                  disabled={loading || !name.trim() || !birthDate}
                  className="dbz-button w-full py-4 text-lg mt-4"
                >
                  {loading ? (
                    <span className="flex items-center justify-center gap-2">
                      <span className="animate-spin">⚡</span>
                      측정 중...
                    </span>
                  ) : (
                    "전투력 측정하기 ⚡"
                  )}
                </button>
              </div>
            </div>

            {loading && (
              <div className="text-center">
                <div className="scouter-text text-2xl animate-pulse mb-2">
                  스캔 중...
                </div>
                <div className="flex justify-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <div
                      key={i}
                      className="w-2 h-8 bg-green-500 animate-pulse"
                      style={{ animationDelay: `${i * 0.1}s` }}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Result Display */
          result && (
            <div className="max-w-2xl mx-auto animate-fade-in">
              {/* Power Level Display */}
              <div className="power-level-display p-8 mb-6 text-center">
                <div className="mb-4">
                  <span className="text-green-400/70 text-sm">TARGET: {name}</span>
                </div>

                <div className="mb-2">
                  <span className="text-green-400 text-xl">POWER LEVEL</span>
                </div>

                <div
                  className={`text-5xl md:text-7xl font-bold mb-4 ${getPowerClass(
                    displayedPower
                  )} ${displayedPower >= 9000 ? "animate-power-up" : ""}`}
                  style={{ fontFamily: "'Orbitron', monospace" }}
                >
                  {formatPower(displayedPower)}
                </div>

                {displayedPower >= 9000 && displayedPower === result.powerLevel && (
                  <div className="text-yellow-400 text-xl animate-pulse mb-4">
                    IT&apos;S OVER 9000!!!
                  </div>
                )}

                <div className="text-2xl text-orange-400 font-bold mb-2">
                  &quot;{result.title}&quot;
                </div>

                <div className="text-green-300 italic text-lg">
                  &quot;{result.battleCry}&quot;
                </div>
              </div>

              {/* Analysis */}
              <div className="ability-card p-6 mb-6">
                <h3 className="text-green-400 text-lg mb-3 flex items-center gap-2">
                  <span>📊</span> 전투력 분석
                </h3>
                <p className="text-gray-300">{result.analysis}</p>
              </div>

              {/* Special Abilities */}
              <div className="mb-6">
                <h3 className="text-green-400 text-lg mb-4 flex items-center gap-2">
                  <span>⚡</span> 특수능력
                </h3>
                <div className="grid gap-4">
                  {result.abilities.map((ability, index) => (
                    <div
                      key={index}
                      className="ability-card p-4 flex items-start gap-4"
                      style={{ animationDelay: `${index * 0.2}s` }}
                    >
                      <div className="text-3xl">{ability.icon}</div>
                      <div>
                        <h4 className="text-orange-400 font-bold mb-1">
                          {ability.name}
                        </h4>
                        <p className="text-gray-400 text-sm">
                          {ability.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div className="ability-card p-4">
                  <h4 className="text-red-400 text-sm mb-2">⚠️ 약점</h4>
                  <p className="text-gray-300">{result.weakness}</p>
                </div>
                <div className="ability-card p-4">
                  <h4 className="text-blue-400 text-sm mb-2">
                    🤝 최적의 파트너
                  </h4>
                  <p className="text-gray-300">{result.compatibleFighter}</p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <button
                  onClick={shareResult}
                  className="dbz-button flex-1 py-4 text-lg"
                >
                  공유하기 📤
                </button>
                <button
                  onClick={reset}
                  className="flex-1 py-4 text-lg bg-gray-800 text-green-400 rounded-full border-2 border-green-500/50 hover:border-green-400 transition-all"
                >
                  다시 측정하기 🔄
                </button>
              </div>
            </div>
          )
        )}

        {/* Footer */}
        <div className="text-center mt-12 text-green-400/50 text-sm">
          <p>© 2024 Capsule Corp. | 스카우터 기술 제공</p>
        </div>
      </div>
    </main>
  );
}
