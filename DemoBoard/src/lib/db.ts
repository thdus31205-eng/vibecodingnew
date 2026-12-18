import "server-only";
import { promises as fs } from "fs";
import path from "path";

export type User = {
  id: string; // 로그인 아이디
  passwordHash: string;
  createdAt: string;
};

export type Post = {
  id: number;
  title: string;
  content: string;
  authorId: string;
  views: number; // 이 글을 본 사용자 수
  viewers?: string[]; // 본 사용자 아이디 (같은 사람은 한 번만 집계)
  createdAt: string;
  updatedAt: string;
};

export type Comment = {
  id: number;
  postId: number;
  content: string;
  authorId: string;
  createdAt: string;
};

export type Session = {
  token: string;
  userId: string;
  expiresAt: string;
};

type Data = {
  users: User[];
  posts: Post[];
  comments: Comment[];
  sessions: Session[];
  seq: { post: number; comment: number };
};

const DB_PATH = path.join(process.cwd(), "data", "db.json");

const empty = (): Data => ({
  users: [],
  posts: [],
  comments: [],
  sessions: [],
  seq: { post: 0, comment: 0 },
});

async function load(): Promise<Data> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf8");
    return { ...empty(), ...JSON.parse(raw) };
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return empty();
    throw e;
  }
}

async function save(data: Data) {
  await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
  const tmp = `${DB_PATH}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tmp, DB_PATH);
}

// 쓰기 작업을 한 번에 하나씩 처리해 파일이 꼬이지 않게 한다.
let queue: Promise<unknown> = Promise.resolve();

export function read<T>(fn: (data: Data) => T): Promise<T> {
  return load().then(fn);
}

export function write<T>(fn: (data: Data) => T): Promise<T> {
  const run = queue.then(async () => {
    const data = await load();
    const result = fn(data);
    await save(data);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}
