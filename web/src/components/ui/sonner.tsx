"use client";

import { Toaster as Sonner, toast } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="bottom-right"
      richColors
      closeButton
      descriptionClassNames="text-sm"
      action={
        {
          label: "Dismiss",
          onClick: () => toast.dismiss(),
        }
      }
    />
  );
}

export { toast };
