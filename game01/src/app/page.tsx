import { GameCanvas } from "@/components/game/game-canvas";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const CONTROLS = [
  { keys: ["←↑↓→", "WASD"], label: "이동" },
  { keys: ["Z", "Space"], label: "기관포 (공중 적)" },
  { keys: ["X"], label: "폭탄 (조준점의 지상 적)" },
  { keys: ["P", "Esc"], label: "일시정지" },
];

const ENEMIES = [
  { name: "드론", color: "bg-red-600", layer: "공중", score: 100 },
  { name: "다이버", color: "bg-orange-500", layer: "공중", score: 200 },
  { name: "건쉽", color: "bg-violet-600", layer: "공중", score: 800 },
  { name: "포대", color: "bg-stone-400", layer: "지상", score: 300 },
  { name: "전차", color: "bg-lime-700", layer: "지상", score: 400 },
  { name: "벙커", color: "bg-gray-500", layer: "지상", score: 800 },
  { name: "요새 (보스)", color: "bg-cyan-500", layer: "지상", score: 6000 },
];

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[radial-gradient(ellipse_at_top,#0c4a6e_0%,#020617_60%)] p-4 lg:flex-row lg:items-start lg:p-8">
      <GameCanvas />

      <div className="flex w-full max-w-sm flex-col gap-4">
        <Card>
          <CardHeader>
            <CardTitle>조작법</CardTitle>
            <CardDescription>터치 화면에서는 드래그로 이동하며 자동 사격·폭격합니다.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            {CONTROLS.map((c) => (
              <div key={c.label} className="flex items-center justify-between gap-2">
                <span className="text-muted-foreground">{c.label}</span>
                <span className="flex gap-1">
                  {c.keys.map((k) => (
                    <kbd key={k} className="rounded border bg-muted px-1.5 py-0.5 font-mono text-xs">
                      {k}
                    </kbd>
                  ))}
                </span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>적 정보</CardTitle>
            <CardDescription>공중 적은 기관포, 지상 적은 폭탄으로만 격파할 수 있습니다.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-2 text-sm">
            {ENEMIES.map((e) => (
              <div key={e.name} className="flex items-center gap-2">
                <span className={`size-3 rounded-sm ${e.color}`} />
                <span className="flex-1">{e.name}</span>
                <Badge variant={e.layer === "공중" ? "default" : "outline"}>{e.layer}</Badge>
                <span className="w-12 text-right font-mono text-xs text-muted-foreground">{e.score}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <p className="px-1 text-xs text-muted-foreground">
          스테이지가 진행되면 지상 요새가 나타나 스크롤이 멈춥니다. 네 개의 코어를 폭격한 뒤 드러난 중앙
          핵을 세 번 폭격하면 다음 스테이지로 넘어갑니다. 20,000점마다 기체가 1대 늘어납니다.
        </p>
      </div>
    </main>
  );
}
