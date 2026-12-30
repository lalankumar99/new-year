export default function Loading() {
  return (
    <div className="mx-auto flex min-h-[65vh] w-full max-w-4xl flex-col items-center justify-center px-6 py-20 text-center">
      <div className="relative flex h-14 w-14 items-center justify-center">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400/25" />
        <span className="relative inline-flex h-10 w-10 animate-spin rounded-full border-2 border-amber-400/25 border-t-amber-400" />
      </div>

      <p className="mt-5 text-xs font-semibold uppercase tracking-[0.28em] text-amber-200/80">
        Loading Celebration...
      </p>
    </div>
  );
}
