import Skeleton from "../ui/Skeleton";

export function BlogCardSkeleton({ className = "" }) {
  return <div aria-hidden="true" className={className}><Skeleton className="aspect-[1.55] w-full rounded-lg" /><div className="space-y-3 px-3 pb-3 pt-4"><Skeleton className="h-3 w-32" /><Skeleton className="h-6 w-11/12" /><Skeleton className="h-4 w-full" /><Skeleton className="h-4 w-4/5" /><div className="flex justify-between pt-5"><Skeleton className="h-4 w-24" /><Skeleton className="h-4 w-16" /></div></div></div>;
}

export function BlogDetailSkeleton({ label }) {
  return <main aria-label={label} aria-busy="true" className="px-5 pb-10 pt-6 sm:px-8 sm:pb-14 sm:pt-8 lg:px-12 lg:pb-16 lg:pt-10"><div><div className="grid items-center gap-6 rounded-2xl border border-border bg-white p-5 sm:p-7 lg:grid-cols-12 lg:gap-10"><Skeleton className="aspect-[4/3] w-full rounded-xl lg:col-span-4" /><div className="space-y-5 lg:col-span-8"><Skeleton className="h-4 w-28" /><Skeleton className="h-8 w-3/4" /><div className="grid gap-4 border-t border-border pt-5 sm:grid-cols-3">{[1,2,3].map((n) => <Skeleton key={n} className="h-10 w-28" />)}</div></div></div><div className="mt-8 space-y-5 rounded-2xl border border-border bg-white p-5 sm:p-8">{[1,2,3,4].map((n) => <Skeleton key={n} className="h-6 w-full" />)}</div></div></main>;
}
