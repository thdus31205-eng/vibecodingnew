import { cn } from "@/lib/utils";

export function Section({
  id,
  eyebrow,
  title,
  className,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("py-20", className)}>
      <div className="mx-auto max-w-5xl px-4">
        <p className="font-mono text-xs font-semibold tracking-widest text-primary uppercase">
          {eyebrow}
        </p>
        <h2 id={`${id}-title`} className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          {title}
        </h2>
        <div className="mt-10">{children}</div>
      </div>
    </section>
  );
}
