import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, Pencil, Trash2, X } from "lucide-react";
import { addComment, deleteComment, deletePost } from "@/app/actions/posts";
import { CommentForm } from "@/components/comment-form";
import { ConfirmButton } from "@/components/confirm-button";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/auth";
import { formatDateTime } from "@/lib/format";
import { viewPost } from "@/lib/posts";

async function PostPageContent({ params }: PageProps<"/posts/[id]">) {
  const id = Number((await params).id);
  const user = await requireUser(`/posts/${id}`);
  const data = Number.isInteger(id) ? await viewPost(id, user.id) : null;
  if (!data) notFound();

  const { post, comments } = data;
  const isAuthor = post.authorId === user.id;
  const edited = post.updatedAt !== post.createdAt;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="border-b">
          <CardTitle className="text-2xl break-words">{post.title}</CardTitle>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{post.authorId}</span>
            {isAuthor && <Badge variant="secondary">내 글</Badge>}
            <span>{formatDateTime(post.createdAt)}</span>
            {edited && <span>(수정됨 {formatDateTime(post.updatedAt)})</span>}
            <span className="flex items-center gap-1">
              <Eye className="size-4" />
              {post.views}
            </span>
          </div>
        </CardHeader>
        <CardContent className="min-h-40 py-2 leading-7 whitespace-pre-wrap break-words">
          {post.content}
        </CardContent>
        <CardFooter className="flex justify-between border-t">
          <Link href="/" className={buttonVariants({ variant: "outline" })}>
            <ArrowLeft />
            목록
          </Link>
          {isAuthor && (
            <div className="flex gap-2">
              <Link href={`/posts/${post.id}/edit`} className={buttonVariants({ variant: "outline" })}>
                <Pencil />
                수정
              </Link>
              <ConfirmButton
                variant="destructive"
                action={deletePost.bind(null, post.id)}
                message="이 글을 삭제할까요? 댓글도 함께 삭제됩니다."
              >
                <Trash2 />
                삭제
              </ConfirmButton>
            </div>
          )}
        </CardFooter>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>댓글 {comments.length}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {comments.length > 0 && (
            <ul className="divide-y">
              {comments.map((c) => (
                <li key={c.id} className="py-3 first:pt-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{c.authorId}</span>
                      {c.authorId === post.authorId && <Badge variant="outline">작성자</Badge>}
                      <span className="text-muted-foreground">{formatDateTime(c.createdAt)}</span>
                    </div>
                    {c.authorId === user.id && (
                      <ConfirmButton
                        variant="ghost"
                        size="icon-xs"
                        aria-label="댓글 삭제"
                        action={deleteComment.bind(null, post.id, c.id)}
                        message="댓글을 삭제할까요?"
                      >
                        <X />
                      </ConfirmButton>
                    )}
                  </div>
                  <p className="mt-1 text-sm whitespace-pre-wrap break-words">{c.content}</p>
                </li>
              ))}
            </ul>
          )}
          <CommentForm action={addComment.bind(null, post.id)} />
        </CardContent>
      </Card>
    </div>
  );
}

export default function PostPage(props: PageProps<"/posts/[id]">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <PostPageContent {...props} />
    </Suspense>
  );
}
