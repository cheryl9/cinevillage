export default function Pagination({ currentPage, totalPages, onPageChange }) {
  const maxVisible = 3;

  // Calculate which pages to show around current
  let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
  let endPage = Math.min(totalPages, startPage + maxVisible - 1);

  if (endPage - startPage + 1 < maxVisible) {
    startPage = Math.max(1, endPage - maxVisible + 1);
  }

  const pages = [];

  // Previous button
  pages.push(
    <button
      key="prev"
      onClick={() => onPageChange(Math.max(1, currentPage - 1))}
      disabled={currentPage === 1}
      style={{
        padding: "8px 12px",
        margin: "0 4px",
        background: currentPage === 1 ? "#2a2a2a" : "#1a1a1a",
        color: currentPage === 1 ? "#555" : "#e5e5e5",
        border: "1px solid #2a2a2a",
        borderRadius: "6px",
        cursor: currentPage === 1 ? "not-allowed" : "pointer",
        fontSize: "13px",
        fontWeight: "500",
      }}
    >
      ←
    </button>,
  );

  // Show page 1 always
  pages.push(
    <button
      key={1}
      onClick={() => onPageChange(1)}
      style={{
        padding: "8px 12px",
        margin: "0 4px",
        background: currentPage === 1 ? "#e50914" : "#1a1a1a",
        color: "#e5e5e5",
        border: currentPage === 1 ? "1px solid #e50914" : "1px solid #2a2a2a",
        borderRadius: "6px",
        cursor: "pointer",
        fontSize: "13px",
        fontWeight: currentPage === 1 ? "600" : "400",
      }}
    >
      1
    </button>,
  );

  // Ellipsis after page 1
  if (startPage > 2) {
    pages.push(
      <span
        key="ellipsis-start"
        style={{
          padding: "8px 4px",
          color: "#555",
          fontSize: "13px",
        }}
      >
        ...
      </span>,
    );
  }

  // Page numbers around current (skip if includes page 1)
  for (let i = startPage; i <= endPage; i++) {
    if (i !== 1 && i !== totalPages) {
      pages.push(
        <button
          key={i}
          onClick={() => onPageChange(i)}
          style={{
            padding: "8px 12px",
            margin: "0 4px",
            background: i === currentPage ? "#e50914" : "#1a1a1a",
            color: "#e5e5e5",
            border:
              i === currentPage ? "1px solid #e50914" : "1px solid #2a2a2a",
            borderRadius: "6px",
            cursor: "pointer",
            fontSize: "13px",
            fontWeight: i === currentPage ? "600" : "400",
          }}
        >
          {i}
        </button>,
      );
    }
  }

  // Ellipsis before last page
  if (endPage < totalPages - 1) {
    pages.push(
      <span
        key="ellipsis-end"
        style={{
          padding: "8px 4px",
          color: "#555",
          fontSize: "13px",
        }}
      >
        ...
      </span>,
    );
  }

  // Show last page always (if more than 1 page)
  if (totalPages > 1) {
    pages.push(
      <button
        key={totalPages}
        onClick={() => onPageChange(totalPages)}
        style={{
          padding: "8px 12px",
          margin: "0 4px",
          background: currentPage === totalPages ? "#e50914" : "#1a1a1a",
          color: "#e5e5e5",
          border:
            currentPage === totalPages
              ? "1px solid #e50914"
              : "1px solid #2a2a2a",
          borderRadius: "6px",
          cursor: "pointer",
          fontSize: "13px",
          fontWeight: currentPage === totalPages ? "600" : "400",
        }}
      >
        {totalPages}
      </button>,
    );
  }

  // Next button
  pages.push(
    <button
      key="next"
      onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
      disabled={currentPage === totalPages}
      style={{
        padding: "8px 12px",
        margin: "0 4px",
        background: currentPage === totalPages ? "#2a2a2a" : "#1a1a1a",
        color: currentPage === totalPages ? "#555" : "#e5e5e5",
        border: "1px solid #2a2a2a",
        borderRadius: "6px",
        cursor: currentPage === totalPages ? "not-allowed" : "pointer",
        fontSize: "13px",
        fontWeight: "500",
      }}
    >
      →
    </button>,
  );

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        gap: "4px",
        marginTop: "32px",
        paddingBottom: "20px",
        flexWrap: "wrap",
      }}
    >
      {pages}
    </div>
  );
}
