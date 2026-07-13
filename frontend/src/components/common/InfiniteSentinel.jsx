import { useEffect } from 'react';
import { useInView } from 'react-intersection-observer';

// Invisible scroll sentinel for infinite queries (same pattern as the
// notifications sheet): when it drifts into view, pull the next page of 30.
// Pass the whole infinite-query result: <InfiniteSentinel query={lettersQuery} />
const InfiniteSentinel = ({ query, className = '' }) => {
  const { hasNextPage, isFetchingNextPage, fetchNextPage } = query;
  const { ref, inView } = useInView({ rootMargin: '240px' });

  useEffect(() => {
    if (inView && hasNextPage && !isFetchingNextPage) fetchNextPage();
  }, [inView, hasNextPage, isFetchingNextPage, fetchNextPage]);

  if (!hasNextPage) return null;

  return (
    <div className={className}>
      <div ref={ref} aria-hidden className="h-px" />
      {isFetchingNextPage && (
        <p className="py-3 text-center text-xs text-content-faint">Loading more…</p>
      )}
    </div>
  );
};

export default InfiniteSentinel;
