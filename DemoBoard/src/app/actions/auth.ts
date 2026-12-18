"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { createSession, deleteSession } from "@/lib/auth";
import { read, write } from "@/lib/db";

export type AuthState = {
  error?: string;
  id?: string;
};

const ID_RULE = /^[a-zA-Z0-9_]{4,20}$/;

function safeNext(next: FormDataEntryValue | null) {
  const value = typeof next === "string" ? next : "";
  // 다른 사이트로 넘어가지 않도록 같은 사이트 경로만 허용
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

export async function signup(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const id = String(formData.get("id") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");

  if (!ID_RULE.test(id)) {
    return { id, error: "아이디는 영문, 숫자, _ 조합 4~20자로 입력해 주세요." };
  }
  if (password.length < 6) {
    return { id, error: "비밀번호는 6자 이상이어야 합니다." };
  }
  if (password !== confirm) {
    return { id, error: "비밀번호 확인이 일치하지 않습니다." };
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const created = await write((db) => {
    if (db.users.some((u) => u.id.toLowerCase() === id.toLowerCase())) return false;
    db.users.push({ id, passwordHash, createdAt: new Date().toISOString() });
    return true;
  });

  if (!created) {
    return { id, error: "이미 사용 중인 아이디입니다." };
  }

  await createSession(id);
  redirect("/");
}

export async function login(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const id = String(formData.get("id") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!id || !password) {
    return { id, error: "아이디와 비밀번호를 입력해 주세요." };
  }

  const user = await read((db) => db.users.find((u) => u.id.toLowerCase() === id.toLowerCase()));
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;

  if (!user || !ok) {
    return { id, error: "아이디 또는 비밀번호가 올바르지 않습니다." };
  }

  await createSession(user.id);
  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  await deleteSession();
  redirect("/");
}
