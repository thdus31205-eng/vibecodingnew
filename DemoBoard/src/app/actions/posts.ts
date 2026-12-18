"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { write } from "@/lib/db";

export type PostState = {
  error?: string;
  title?: string;
  content?: string;
};

function readPostForm(formData: FormData) {
  const title = String(formData.get("title") ?? "").trim();
  const content = String(formData.get("content") ?? "").trim();
  let error: string | undefined;
  if (!title) error = "제목을 입력해 주세요.";
  else if (title.length > 100) error = "제목은 100자 이내로 입력해 주세요.";
  else if (!content) error = "내용을 입력해 주세요.";
  else if (content.length > 10000) error = "내용은 10,000자 이내로 입력해 주세요.";
  return { title, content, error };
}

export async function createPost(_prev: PostState, formData: FormData): Promise<PostState> {
  const user = await requireUser("/posts/new");
  const { title, content, error } = readPostForm(formData);
  if (error) return { error, title, content };

  const id = await write((db) => {
    const now = new Date().toISOString();
    const id = ++db.seq.post;
    db.posts.push({ id, title, content, authorId: user.id, views: 0, createdAt: now, updatedAt: now });
    return id;
  });

  revalidatePath("/");
  redirect(`/posts/${id}`);
}

export async function updatePost(
  postId: number,
  _prev: PostState,
  formData: FormData,
): Promise<PostState> {
  const user = await requireUser(`/posts/${postId}/edit`);
  const { title, content, error } = readPostForm(formData);
  if (error) return { error, title, content };

  const result = await write((db) => {
    const post = db.posts.find((p) => p.id === postId);
    if (!post) return "not_found";
    if (post.authorId !== user.id) return "forbidden";
    post.title = title;
    post.content = content;
    post.updatedAt = new Date().toISOString();
    return "ok";
  });

  if (result === "not_found") return { error: "글을 찾을 수 없습니다.", title, content };
  if (result === "forbidden") return { error: "본인이 쓴 글만 수정할 수 있습니다.", title, content };

  revalidatePath("/");
  redirect(`/posts/${postId}`);
}

export async function deletePost(postId: number) {
  const user = await requireUser();
  await write((db) => {
    const post = db.posts.find((p) => p.id === postId);
    if (!post || post.authorId !== user.id) return;
    db.posts = db.posts.filter((p) => p.id !== postId);
    db.comments = db.comments.filter((c) => c.postId !== postId);
  });
  revalidatePath("/");
  redirect("/");
}

export type CommentState = { error?: string; ok?: number };

export async function addComment(
  postId: number,
  _prev: CommentState,
  formData: FormData,
): Promise<CommentState> {
  const user = await requireUser(`/posts/${postId}`);
  const content = String(formData.get("content") ?? "").trim();
  if (!content) return { error: "댓글 내용을 입력해 주세요." };
  if (content.length > 1000) return { error: "댓글은 1,000자 이내로 입력해 주세요." };

  const added = await write((db) => {
    if (!db.posts.some((p) => p.id === postId)) return false;
    db.comments.push({
      id: ++db.seq.comment,
      postId,
      content,
      authorId: user.id,
      createdAt: new Date().toISOString(),
    });
    return true;
  });
  if (!added) return { error: "글을 찾을 수 없습니다." };

  revalidatePath(`/posts/${postId}`);
  return { ok: Date.now() };
}

export async function deleteComment(postId: number, commentId: number) {
  const user = await requireUser();
  await write((db) => {
    db.comments = db.comments.filter((c) => !(c.id === commentId && c.authorId === user.id));
  });
  revalidatePath(`/posts/${postId}`);
}
