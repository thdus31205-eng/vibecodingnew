"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import type { PostState } from "@/app/actions/posts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  action: (state: PostState, formData: FormData) => Promise<PostState>;
  initial?: { title: string; content: string };
  submitLabel: string;
};

export function PostForm({ action, initial, submitLabel }: Props) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, {
    title: initial?.title,
    content: initial?.content,
  });

  return (
    <form action={formAction} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="title">제목</Label>
        <Input
          id="title"
          name="title"
          maxLength={100}
          defaultValue={state.title}
          placeholder="제목을 입력하세요"
          required
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="content">내용</Label>
        <Textarea
          id="content"
          name="content"
          rows={14}
          maxLength={10000}
          defaultValue={state.content}
          placeholder="내용을 입력하세요"
          required
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={() => router.back()}>
          취소
        </Button>
        <Button type="submit" disabled={pending}>
          {pending ? "저장 중…" : submitLabel}
        </Button>
      </div>
    </form>
  );
}
