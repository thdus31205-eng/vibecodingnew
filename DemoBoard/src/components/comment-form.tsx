"use client";

import { useActionState } from "react";
import type { CommentState } from "@/app/actions/posts";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Props = {
  action: (state: CommentState, formData: FormData) => Promise<CommentState>;
};

export function CommentForm({ action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});

  return (
    // 댓글이 등록될 때마다 key가 바뀌어 입력창이 비워진다.
    <form key={state.ok} action={formAction} className="space-y-2">
      <Textarea name="content" rows={3} maxLength={1000} placeholder="댓글을 남겨 보세요" required />
      <div className="flex items-center justify-between">
        <p role="alert" className="text-sm text-destructive">
          {state.error}
        </p>
        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "등록 중…" : "댓글 등록"}
        </Button>
      </div>
    </form>
  );
}
