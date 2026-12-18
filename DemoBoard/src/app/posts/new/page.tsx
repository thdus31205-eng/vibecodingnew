import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import { createPost } from "@/app/actions/posts";
import { PostForm } from "@/components/post-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";

async function NewPostPageContent() {
  await requireUser("/posts/new");

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">새 글 쓰기</CardTitle>
      </CardHeader>
      <CardContent>
        <PostForm action={createPost} submitLabel="등록" />
      </CardContent>
    </Card>
  );
}

export default function NewPostPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <NewPostPageContent />
    </Suspense>
  );
}
