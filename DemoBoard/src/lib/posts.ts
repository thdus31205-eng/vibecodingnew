import "server-only";
import { read, write } from "./db";

export const PAGE_SIZE = 10;

export async function listPosts(page: number, query: string) {
  return read((db) => {
    const q = query.trim().toLowerCase();
    const filtered = db.posts
      .filter(
        (p) =>
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.content.toLowerCase().includes(q) ||
          p.authorId.toLowerCase().includes(q),
      )
      .sort((a, b) => b.id - a.id);

    const total = filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const current = Math.min(Math.max(1, page), totalPages);
    const items = filtered
      .slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
      .map((p) => ({
        ...p,
        commentCount: db.comments.filter((c) => c.postId === p.id).length,
      }));

    return { items, total, totalPages, page: current };
  });
}

export async function getPost(id: number) {
  return read((db) => db.posts.find((p) => p.id === id) ?? null);
}

/** 상세 보기: 처음 본 사용자면 조회수를 1 올리고 글과 댓글을 돌려준다. */
export async function viewPost(id: number, userId: string) {
  return write((db) => {
    const post = db.posts.find((p) => p.id === id);
    if (!post) return null;
    post.viewers ??= [];
    if (!post.viewers.includes(userId)) {
      post.viewers.push(userId);
      post.views = post.viewers.length;
    }
    const comments = db.comments
      .filter((c) => c.postId === id)
      .sort((a, b) => a.id - b.id);
    return { post: { ...post }, comments };
  });
}
