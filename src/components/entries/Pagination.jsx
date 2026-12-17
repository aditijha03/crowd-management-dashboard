import { ChevronLeft, ChevronRight } from 'lucide-react';

function buildPageTokens(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const tokens = [1];

  const windowStart = Math.max(2, currentPage - 1);
  const windowEnd = Math.min(totalPages - 1, currentPage + 1);

  if (windowStart > 2) {
    tokens.push('ellipsis-left');
  }

  for (let p = windowStart; p <= windowEnd; p += 1) {
    tokens.push(p);
  }

  if (windowEnd < totalPages - 1) {
    tokens.push('ellipsis-right');
  }

  tokens.push(totalPages);
  return tokens;
}

export default function Pagination({
  pageNumber,
  totalPages,
  onPageChange,
  disabled = false,
}) {
  if (!totalPages || totalPages <= 1) return null;

  const tokens = buildPageTokens(pageNumber, totalPages);

  return (
    <nav
      aria-label="Crowd entries pagination"
      className="flex items-center justify-center gap-1 sm:gap-2 pt-2 select-none"
    >
      <button
        type="button"
        onClick={() => onPageChange(pageNumber - 1)}
        disabled={disabled || pageNumber <= 1}
        aria-label="Previous page"
        className="flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {tokens.map((token) => {
        if (typeof token === 'string') {
          return (
            <span
              key={token}
              className="flex h-8 min-w-[28px] items-center justify-center rounded border border-gray-300 px-1.5 text-xs text-gray-500"
            >
              ...
            </span>
          );
        }

        const isActive = token === pageNumber;
        return (
          <button
            key={token}
            type="button"
            onClick={() => onPageChange(token)}
            disabled={disabled || isActive}
            aria-current={isActive ? 'page' : undefined}
            className={`flex h-8 min-w-[28px] items-center justify-center px-2 text-xs transition ${
              isActive
                ? 'border-b-2 border-[#009490] font-semibold text-gray-900'
                : 'rounded-md text-gray-600 hover:bg-gray-100 hover:text-gray-900'
            }`}
          >
            {token}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange(pageNumber + 1)}
        disabled={disabled || pageNumber >= totalPages}
        aria-label="Next page"
        className="flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
