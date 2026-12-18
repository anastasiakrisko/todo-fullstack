type Props = {
  page: number
  pageCount: number
  onChange: (page: number) => void
}

export function Pagination({ page, pageCount, onChange }: Props) {
  if (pageCount <= 1) return null

  return (
    <nav className="pagination" aria-label="Сторінки">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)}>
        Назад
      </button>
      <span>
        {page} з {pageCount}
      </span>
      <button disabled={page >= pageCount} onClick={() => onChange(page + 1)}>
        Далі
      </button>
    </nav>
  )
}
