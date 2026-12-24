"use client";

import { Skeleton } from "@heroui/react";

export function SkeletonNotes() {
  return (
    <ul className="flex flex-col gap-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="w-full flex flex-col gap-2 p-2">
          <Skeleton className="h-4 w-full rounded-md" />
          <Skeleton className="h-2 w-5/6 rounded-md" />
          <Skeleton className="h-2 w-4/6 rounded-md" />
          <Skeleton className="h-2 w-full rounded-md" />
          <Skeleton className="h-2 w-3/6 rounded-md" />
        </div>
      ))}
    </ul>
  );
}
