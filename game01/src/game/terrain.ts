// 절차적으로 생성되는 지형 (강, 숲, 모래, 도로, 다리)
// 월드 좌표: dist(스크롤 누적 거리) 기준, 화면 아래쪽이 월드 원점에 가깝다.

export const W = 360;
export const H = 640;
export const TILE = 24;
export const COLS = W / TILE;

export type TileType = "water" | "sand" | "forest" | "grass" | "dirt" | "road" | "bridge";

function hash(x: number, y: number): number {
  let h = (Math.imul(x, 374761393) + Math.imul(y, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967295;
}

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

function valueNoise(x: number, y: number): number {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = smooth(x - ix);
  const fy = smooth(y - iy);
  const a = hash(ix, iy);
  const b = hash(ix + 1, iy);
  const c = hash(ix, iy + 1);
  const d = hash(ix + 1, iy + 1);
  return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
}

export function riverCenter(row: number): number {
  return W / 2 + Math.sin(row * 0.045) * 110 + Math.sin(row * 0.11 + 1.3) * 35;
}

export function tileAt(col: number, row: number): TileType {
  const x = col * TILE + TILE / 2;
  const d = Math.abs(x - riverCenter(row));
  const isRoad = ((row % 64) + 64) % 64 === 0;
  if (d < 34) return isRoad ? "bridge" : "water";
  if (isRoad) return "road";
  if (d < 50) return "sand";
  const n = valueNoise(col * 0.32, row * 0.32);
  if (n > 0.62) return "forest";
  if (n < 0.18) return "dirt";
  return "grass";
}

/** 화면 좌표 (x, y)가 물 위인지 */
export function isWaterAt(x: number, y: number, dist: number): boolean {
  const worldY = dist + (H - y);
  const row = Math.floor(worldY / TILE);
  const col = Math.floor(x / TILE);
  return tileAt(col, row) === "water";
}

const GRASS = ["#5d8c3c", "#62923f", "#679843"];

export function drawTerrain(ctx: CanvasRenderingContext2D, dist: number) {
  const firstRow = Math.floor(dist / TILE);
  const rows = Math.ceil(H / TILE) + 1;
  for (let r = firstRow; r <= firstRow + rows; r++) {
    const y = Math.floor(H - (r * TILE - dist) - TILE);
    for (let c = 0; c < COLS; c++) {
      const t = tileAt(c, r);
      const x = c * TILE;
      const h = hash(c, r);
      switch (t) {
        case "water":
          ctx.fillStyle = "#2a6a9e";
          ctx.fillRect(x, y, TILE, TILE + 1);
          if (h > 0.6) {
            ctx.fillStyle = "#3d83bb";
            ctx.fillRect(x + 4 + h * 8, y + 8, 8, 2);
          }
          break;
        case "sand":
          ctx.fillStyle = h > 0.5 ? "#cdb579" : "#c6ad70";
          ctx.fillRect(x, y, TILE, TILE + 1);
          break;
        case "forest":
          ctx.fillStyle = "#2e5a29";
          ctx.fillRect(x, y, TILE, TILE + 1);
          ctx.fillStyle = "#3b7234";
          ctx.beginPath();
          ctx.arc(x + 7 + h * 6, y + 8, 6, 0, Math.PI * 2);
          ctx.arc(x + 16 - h * 4, y + 16, 7, 0, Math.PI * 2);
          ctx.fill();
          break;
        case "dirt":
          ctx.fillStyle = h > 0.5 ? "#8a7448" : "#83703f";
          ctx.fillRect(x, y, TILE, TILE + 1);
          break;
        case "road":
        case "bridge":
          ctx.fillStyle = t === "bridge" ? "#8b6b4a" : "#5f6266";
          ctx.fillRect(x, y, TILE, TILE + 1);
          ctx.fillStyle = t === "bridge" ? "#6b4f34" : "#d9d4a0";
          ctx.fillRect(x + 4, y + TILE / 2 - 1, 12, 2);
          break;
        default:
          ctx.fillStyle = GRASS[Math.floor(h * GRASS.length)];
          ctx.fillRect(x, y, TILE, TILE + 1);
      }
    }
  }
}
