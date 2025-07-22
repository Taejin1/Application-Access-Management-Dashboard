import { useMemo } from 'react'

type User = {
  azureId: string
  avatar: string
  id: string
  name?: string
  fullName?: string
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
  selectedSort: 'fullName' | 'status' | 'name',
) {
  return useMemo(() => {
    let users = [...rawUsers]

    // Text search
    if (searchValue.trim()) {
      const needle = searchValue.toLowerCase()
      users = users.filter((u) => {
        const displayName = (u.fullName ?? u.name ?? '').toLowerCase()
        return (
          displayName.includes(needle) ||
          u.email.toLowerCase().includes(needle)
        )
      })
    }

    // group filter
    if (selectedFilters.length) {
    users = users.filter(
        u => selectedFilters.every(f => (u.groups ?? []).includes(f)),
    )
    }

    // sort
    users.sort((a, b) => {
      switch (selectedSort) {
        case 'fullName':
        case 'name':
          {
            const aName = (a.fullName ?? a.name ?? '').localeCompare(
              b.fullName ?? b.name ?? ''
            )
            return aName
          }
        case 'status':
          return (a.status ?? '').localeCompare(b.status ?? '')
        default:
          return 0
      }
    })

    return users
  }, [rawUsers, searchValue, selectedFilters, selectedSort])
}