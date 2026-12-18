"use client";

import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";

type Props = ComponentProps<typeof Button> & {
  action: () => Promise<void>;
  message: string;
};

/** 확인 창을 띄운 뒤 서버 액션을 실행하는 버튼 (삭제 등) */
export function ConfirmButton({ action, message, children, ...props }: Props) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
    >
      <Button type="submit" {...props}>
        {children}
      </Button>
    </form>
  );
}
