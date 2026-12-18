import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import { notFound, redirect } from "next/navigation";
import { updatePost } from "@/app/actions/posts";
import { PostForm } from "@/components/post-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { getPost } from "@/lib/posts";

async function EditPostPageContent({ params }: PageProps<"/posts/[id]/edit">) {
  const id = Number((await params).id);
  const user = await requireUser(`/posts/${id}/edit`);
  const post = Number.isInteger(id) ? await getPost(id) : null;
  if (!post) notFound();
  if (post.authorId !== user.id) redirect(`/posts/${id}`);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">글 수정</CardTitle>
      </CardHeader>
      <CardContent>
        <PostForm
          action={updatePost.bind(null, id)}
          initial={{ title: post.title, content: post.content }}
          submitLabel="수정 완료"
        />
      </CardContent>
    </Card>
  );
}

export default function EditPostPage(props: PageProps<"/posts/[id]/edit">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <EditPostPageContent {...props} />
    </Suspense>
  );
}
