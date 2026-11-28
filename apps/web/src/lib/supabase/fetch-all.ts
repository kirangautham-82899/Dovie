// Supabase returns at most 1,000 rows per request (the API's max-rows
// setting), with no error when there are more. Anything that must see every
// row (the data export, the full journal) reads page by page instead.

const PAGE = 1000;

type Page<T> = PromiseLike<{ data: T[] | null; error: { message: string; code?: string } | null }>;

/**
 * Calls `page(from, to)` for consecutive inclusive ranges until a short page
 * comes back. The query must have a stable order, or rows can repeat or go
 * missing between pages.
 */
export async function fetchAll<T>(page: (from: number, to: number) => Page<T>): Promise<{
  data: T[];
  error: { message: string; code?: string } | null;
}> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await page(from, from + PAGE - 1);
    if (error) return { data: rows, error };
    rows.push(...(data ?? []));
    if (!data || data.length < PAGE) return { data: rows, error: null };
  }
}
