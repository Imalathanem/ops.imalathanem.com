import type { UseInfiniteQueryResult } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { FormError } from '@/components/FormError'

export function LoadMore({ query }: { query: UseInfiniteQueryResult }) {
  return (
    <div className="mt-3 space-y-2">
      <FormError error={query.error} />
      {query.hasNextPage ? (
        <Button
          variant="outline"
          size="sm"
          disabled={query.isFetchingNextPage}
          onClick={() => void query.fetchNextPage()}
        >
          {query.isFetchingNextPage ? 'Yükleniyor…' : 'Daha fazla'}
        </Button>
      ) : null}
    </div>
  )
}
