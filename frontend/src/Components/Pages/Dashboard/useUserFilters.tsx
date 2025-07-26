import { useMemo } from 'react';

type User = {
  azureId: string;
  avatar: string;
  id: string;
  name?: string;
  fullName?: string;
  email: string;
  status: string;
  groups?: string[];
  applications?: string[];
  studies?: string[];
};

export type SortField = 'fullName' | 'status' | 'name';
export type SortDirection = 'asc' | 'desc';

export interface UseUserFiltersParams {
  rawUsers: User[];
  searchValue: string;
  selectedFilters: string[];
  sortField: SortField;
  sortDirection: SortDirection;
  currentPage: number;
  rowsPerPage: number;
}

export interface UseUserFiltersResult {
  pagedUsers: User[];
  totalCount: number;
  pageCount: number;
}

// searching, filtering and sorting
export default function useUserFilters({
  rawUsers,
  searchValue,
  selectedFilters,
  sortField,
  sortDirection,
  currentPage,
  rowsPerPage,
}: UseUserFiltersParams): UseUserFiltersResult {
  return useMemo(() => {
    let users = [...rawUsers];

    // text search
    if (searchValue.trim()) {
      const needle = searchValue.toLowerCase();
      users = users.filter((u) => {
        const displayName = (u.fullName ?? u.name ?? '').toLowerCase();
        return displayName.includes(needle) || u.email.toLowerCase().includes(needle);
      });
    }

    // group filters
    if (selectedFilters.length) {
      users = users.filter((u) => selectedFilters.every((f) => (u.groups ?? []).includes(f)));
    }

    // sort
    users.sort((a, b) => {
      let aVal: string = '';
      let bVal: string = '';

      switch (sortField) {
        case 'fullName':
          aVal = a.fullName ?? '';
          bVal = b.fullName ?? '';
          break;
        case 'name':
          aVal = a.name ?? '';
          bVal = b.name ?? '';
          break;
        case 'status':
          aVal = a.status ?? '';
          bVal = b.status ?? '';
          break;
      }

      const cmp = aVal.localeCompare(bVal);
      return sortDirection === 'asc' ? cmp : -cmp;
    });

    // pagination
    const totalCount = users.length;
    const pageCount = Math.max(1, Math.ceil(totalCount / rowsPerPage));
    const startIdx = (currentPage - 1) * rowsPerPage;
    const pagedUsers = users.slice(startIdx, startIdx + rowsPerPage);

    return { pagedUsers, totalCount, pageCount };
  }, [rawUsers, searchValue, selectedFilters, sortField, sortDirection, currentPage, rowsPerPage]);
}
