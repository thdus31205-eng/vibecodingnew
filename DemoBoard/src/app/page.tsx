import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import Link from "next/link";
import { MessageSquare, PenSquare, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { listPosts, PAGE_SIZE } from "@/lib/posts";
import { cn } from "@/lib/utils";

async function BoardPageContent({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : "";
  const pageParam = Number(typeof params.page === "string" ? params.page : 1) || 1;

  const pageHref = (p: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return s ? `/?${s}` : "/";
  };

  await requireUser(pageHref(pageParam));
  const { items, total, totalPages, page } = await listPosts(pageParam, q);

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div>
          <CardTitle className="text-xl">자유게시판</CardTitle>
          <p className="mt-1 text-sm text-muted-foreground">
            {q ? `“${q}” 검색 결과 ` : "전체 글 "}
            {total}개
          </p>
        </div>
        <div className="flex items-center gap-2">
          <form action="/" className="flex items-center gap-2">
            <Input name="q" defaultValue={q} placeholder="제목·내용·작성자 검색" className="w-52" />
            <Button type="submit" variant="outline" size="icon" aria-label="검색">
              <Search />
            </Button>
          </form>
          <Link href="/posts/new" className={buttonVariants()}>
            <PenSquare />
            글쓰기
          </Link>
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16 text-center">번호</TableHead>
              <TableHead>제목</TableHead>
              <TableHead className="w-28 text-center">작성자</TableHead>
              <TableHead className="hidden w-28 text-center sm:table-cell">작성일</TableHead>
              <TableHead className="hidden w-16 text-center sm:table-cell">조회</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="py-16 text-center text-muted-foreground">
                  {q ? "검색 결과가 없습니다." : "아직 글이 없습니다. 첫 글을 남겨 보세요!"}
                </TableCell>
              </TableRow>
            ) : (
              items.map((post, i) => (
                <TableRow key={post.id}>
                  <TableCell className="text-center text-muted-foreground">
                    {total - (page - 1) * PAGE_SIZE - i}
                  </TableCell>
                  <TableCell className="max-w-0">
                    <Link
                      href={`/posts/${post.id}`}
                      className="flex items-center gap-2 font-medium hover:underline"
                    >
                      <span className="truncate">{post.title}</span>
                      {post.commentCount > 0 && (
                        <span className="flex shrink-0 items-center gap-0.5 text-xs text-primary">
                          <MessageSquare className="size-3" />
                          {post.commentCount}
                        </span>
                      )}
                    </Link>
                  </TableCell>
                  <TableCell className="truncate text-center">{post.authorId}</TableCell>
                  <TableCell className="hidden text-center text-muted-foreground sm:table-cell">
                    {formatDate(post.createdAt)}
                  </TableCell>
                  <TableCell className="hidden text-center text-muted-foreground sm:table-cell">
                    {post.views}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {totalPages > 1 && (
          <nav className="mt-6 flex justify-center gap-1" aria-label="페이지">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <Link
                key={p}
                href={pageHref(p)}
                aria-current={p === page ? "page" : undefined}
                className={cn(
                  buttonVariants({ variant: p === page ? "default" : "ghost", size: "icon" }),
                )}
              >
                {p}
              </Link>
            ))}
          </nav>
        )}
      </CardContent>
    </Card>
  );
}

export default function BoardPage(props: PageProps<"/">) {
  return (
    <Suspense fallback={<PageLoading />}>
      <BoardPageContent {...props} />
    </Suspense>
  );
}
