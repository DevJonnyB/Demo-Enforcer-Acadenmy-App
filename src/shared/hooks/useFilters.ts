// src/shared/hooks/useFilters.ts
import { useState, useMemo } from 'react';

export function useFilters<T>(
  data: T[],
  searchFields: (keyof T)[],
) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search) return data;

    return data.filter(item =>
      searchFields.some(field => {
        const value = item[field];
        if (typeof value === 'string') {
          return value.toLowerCase().includes(search.toLowerCase());
        }
        return false;
      })
    );
  }, [data, search, searchFields]);

  return { search, setSearch, filtered };
}
