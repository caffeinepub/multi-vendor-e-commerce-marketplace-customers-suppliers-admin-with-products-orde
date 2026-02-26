export default function EmptyResults() {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-center">
      <img
        src="/assets/generated/empty-results.dim_1200x800.png"
        alt="No results found"
        className="mb-6 w-full max-w-md opacity-80"
      />
      <h3 className="text-lg font-semibold">No results found</h3>
      <p className="mt-2 text-sm text-muted-foreground">
        Try adjusting your search or filters
      </p>
    </div>
  );
}
