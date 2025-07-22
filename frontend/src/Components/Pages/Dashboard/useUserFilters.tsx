import { useMemo } from 'react'

type User = {
  azureId: string
  avatar: string
  id: string
  name: string
  email: string
  status: string
  groups?: string[]
  applications?: string[]
  studies?: string[]
}

// searching, filtering and sorting 

export default function useUserFilters(
  rawUsers: User[],
  searchValue: string,
  selectedFilters: string[],
  selectedSort: string,
) {
  return useMemo(() => {
    let users = [...rawUsers]

    // Text search
    if (searchValue.trim()) {
      const needle = searchValue.toLowerCase()
      users = users.filter(
        u =>
          (u.name ?? '').toLowerCase().includes(needle) ||
          (u.email ?? '').toLowerCase().includes(needle),
      )
    }

    // group filter
    if (selectedFilters.length) {
    users = users.filter(
        u => selectedFilters.every(f => (u.groups ?? []).includes(f)),
    )
    }

    // sort
switch (selectedSort) {
  case 'name':
    users.sort((a, b) =>
      (a.name ?? '').localeCompare(b.name ?? ''),
    )
    break
  case 'status':
    users.sort((a, b) =>
      (a.status ?? '').localeCompare(b.status ?? ''),
    )
    break
}

    return users
  }, [rawUsers, searchValue, selectedFilters, selectedSort])
}
