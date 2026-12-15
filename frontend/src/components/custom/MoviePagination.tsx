import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

type MoviePaginationProps = {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
};

function MoviePagination({
  currentPage,
  totalPages,
  onPageChange,
}: MoviePaginationProps) {
  // Don't render pagination if there is only one page.
  if (totalPages <= 1) return null;

  // Check whether navigation is possible.
  const isFirstPage = currentPage === 1;
  const isLastPage = currentPage === totalPages;

  // Prevent invalid page navigation.
  const handlePageChange = (page: number) => {
    if (page < 1 || page > totalPages || page === currentPage) {
      return;
    }

    onPageChange(page);
  };

  // Generate page numbers with ellipsis.
  const getPageNumbers = () => {
    const pages: (number | "ellipsis")[] = [];

    for (let page = 1; page <= totalPages; page++) {
      if (
        page === 1 ||
        page === totalPages ||
        Math.abs(page - currentPage) <= 1
      ) {
        pages.push(page);
      } else if (pages[pages.length - 1] !== "ellipsis") {
        pages.push("ellipsis");
      }
    }

    return pages;
  };

  return (
    <Pagination>
      <PaginationContent>
        {/* Previous button */}
        <PaginationItem>
          <PaginationPrevious
            onClick={() => handlePageChange(currentPage - 1)}
            aria-disabled={isFirstPage}
            className={
              isFirstPage
                ? "pointer-events-none cursor-not-allowed bg-white text-muted-foreground opacity-50"
                : "cursor-pointer bg-white text-[#242A30] hover:bg-primary hover:text-primary-foreground"
            }
          />
        </PaginationItem>

        {/* Page numbers */}
        {getPageNumbers().map((page, index) => (
          <PaginationItem key={`${page}-${index}`}>
            {page === "ellipsis" ? (
              <PaginationEllipsis />
            ) : (
              <PaginationLink
                isActive={currentPage === page}
                aria-current={currentPage === page ? "page" : undefined}
                onClick={() => handlePageChange(page)}
                className={
                  currentPage === page
                    ? "pointer-events-none bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground"
                    : "cursor-pointer bg-white text-[#242A30] hover:bg-primary hover:text-primary-foreground"
                }
              >
                {page}
              </PaginationLink>
            )}
          </PaginationItem>
        ))}

        {/* Next button */}
        <PaginationItem>
          <PaginationNext
            onClick={() => handlePageChange(currentPage + 1)}
            aria-disabled={isLastPage}
            className={
              isLastPage
                ? "pointer-events-none cursor-not-allowed bg-white text-muted-foreground opacity-50"
                : "cursor-pointer bg-white text-[#242A30] hover:bg-primary hover:text-primary-foreground"
            }
          />
        </PaginationItem>
      </PaginationContent>
    </Pagination>
  );
}

export default MoviePagination;
