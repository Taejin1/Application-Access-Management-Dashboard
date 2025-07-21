import type React from 'react'
import { useState, useEffect, useMemo, useRef } from 'react'
import { useNavigate } from 'react-router-dom'

import {
  Box,
  InputAdornment,
  Menu,
  MenuItem,
  Pagination,
  Select,
  FormControl,
  Checkbox,
  Radio,
  RadioGroup,
  FormControlLabel,
  Chip,
  IconButton,
  Divider,
} from '@mui/material'
import { Search, SlidersHorizontal, ArrowUpDown, ChevronDown, EllipsisVertical, UserCheck, Pencil } from 'lucide-react'

import * as S from './DashboardStyles'
import { applicationIcons, vectorSrc, corePalette, chipColours } from './dashboardConstants'
import { usersClient, applicationsClient, groupsClient } from '../apiClients'
import { CustomAvatar } from '../../Common/Avatar'
import CustomTypography from '../../Common/Typography'
import CustomChip from '../../Common/Chip'
import CustomButton from '../../Common/Button'
import EditUserGroupsModal from './EditUserGroupsModal'
import ChipCell from './ChipCell'
import useUserFilters from './useUserFilters'

const DashboardPage: React.FC = (): JSX.Element => {
  const navigate = useNavigate()

  const [searchValue, setSearchValue] = useState('')
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [filterAnchorEl, setFilterAnchorEl] = useState<null | HTMLElement>(null)
  const [sortAnchorEl, setSortAnchorEl] = useState<null | HTMLElement>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(20)
  const [selectedFilters, setSelectedFilters] = useState<string[]>([])
  const [selectedSort, setSelectedSort] = useState<string>('name')

  const [users, setUsers] = useState<any[]>([])
  const [applications, setApplications] = useState<any[]>([])
  const [groups, setGroups] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const [editModalOpen, setEditModalOpen] = useState<boolean>(false)
  const [editingUser, setEditingUser] = useState<any>(null)
  const [groupColumnAnchorEl, setGroupColumnAnchorEl] = useState<null | HTMLElement>(null)

  // Create refs for each row's group column
  const groupColumnRefs = useRef<Map<string, HTMLElement | null>>(new Map())

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      try {
        const [allUsersInfos, allApplications] = await Promise.all([
          usersClient.getAllUsersInfo(),
          applicationsClient.getAllApplications(),
        ])
        setUsers(allUsersInfos)
        setApplications(allApplications)
        const allGroups = await groupsClient.getAllGroups()
        setGroups(allGroups)
      } catch (error) {
        console.error('API call failed:', error)
      }
      setLoading(false)
    }
    fetchData()
  }, [])

  const filteredUsers = useUserFilters(users, searchValue, selectedFilters, selectedSort)

  const pagedUsers = useMemo(
    () => filteredUsers.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage),
    [filteredUsers, currentPage, rowsPerPage],
  )

  // handlers
  const handleMenuClick = (e: React.MouseEvent<HTMLElement>, userId: string) => {
    e.stopPropagation()
    setAnchorEl(e.currentTarget)
    setSelectedUserId(userId)
  }
  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedUserId(null)
  }

  const openFilterMenu = (e: React.MouseEvent<HTMLElement>) => setFilterAnchorEl(e.currentTarget)
  const closeFilterMenu = () => setFilterAnchorEl(null)

  const openSortMenu = (e: React.MouseEvent<HTMLElement>) => setSortAnchorEl(e.currentTarget)
  const closeSortMenu = () => setSortAnchorEl(null)

  const toggleFilter = (option: string) =>
    setSelectedFilters((prev) => (prev.includes(option) ? prev.filter((o) => o !== option) : [...prev, option]))

  // Function to get the user status for the 'Activate user' or 'Deactivate user'
  const getUserStatus = (userId: string) => {
    const user = users.find((u) => u.id === userId)
    if (user) {
      if (user.status === 'Active') {
        return 'Deactivate user'
      } else {
        return 'Activate user'
      }
    } else {
      return 'User not found'
    }
  }

  // function to call the PUT request to update the user status, refresh the users list and close the menu
  const handleUpdateUserStatus = async (userId: string) => {
    try {
      await usersClient.updateUserStatus(userId)
      const updatedUsers = await usersClient.getAllUsersInfo()
      setUsers(updatedUsers)

      handleMenuClose()
    } catch (error) {
      console.error('Failed to update user status:', error)
    }
  }

  // chip helpers
  const getStatusChip = (status: string) =>
    status === 'Active' ? (
      <CustomChip
        label={status}
        colour={chipColours.chipGreenText}
        backgroundColour={chipColours.chipGreenBg}
        fontWeight='bold'
        size='small'
      />
    ) : (
      <CustomChip
        label={status}
        colour={corePalette.red200}
        backgroundColour={corePalette.red10}
        fontWeight='bold'
        size='small'
      />
    )

  const handleSaveUserGroups = async (selectedGroups: string[]) => {
    if (!editingUser) return

    try {
      const updatedUsers = users.map((user) =>
        user.id === editingUser.id ? { ...user, groups: selectedGroups } : user,
      )
      setUsers(updatedUsers)

      console.log(`Updated groups for ${editingUser.name}:`, selectedGroups)
    } catch (error) {
      console.error('Failed to update user groups:', error)
    }
  }

  const handleEditUserGroups = (userId: string) => {
    const user = users.find((u) => u.id === userId)
    if (user) {
      setEditingUser(user)
      // Get the group column element for this specific user
      const groupColumnEl = groupColumnRefs.current.get(userId)
      setGroupColumnAnchorEl(groupColumnEl || null)
      setEditModalOpen(true)
    }
    handleMenuClose()
  }

  // render
  return (
    <S.PageContainer>
      {/* header */}
      <S.HeaderSection>
        <S.SearchInput
          placeholder='Search Users'
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          startAdornment={
            <InputAdornment position='start'>
              <Search size={20} color='#000000' />
            </InputAdornment>
          }
        />

        <S.FilterControls>
          <CustomButton
            variant='outline'
            size='small'
            label='Filter'
            sx={{ border: 'none', color: '#000000' }}
            onClick={openFilterMenu}
            startIcon={<SlidersHorizontal size={16} color='#000000' />}
            endIcon={
              <Box component='span'>
                <ChevronDown size={16} color='#000000' />
              </Box>
            }
          />
          <CustomButton
            variant='outline'
            size='small'
            label='Sort by'
            sx={{ border: 'none', color: '#000000' }}
            onClick={openSortMenu}
            startIcon={<ArrowUpDown size={16} color='#000000' />}
            endIcon={
              <Box component='span'>
                <ChevronDown size={16} color='#000000' />
              </Box>
            }
          />
        </S.FilterControls>
      </S.HeaderSection>

      {/* table */}
      <S.TableSection>
        <S.TableContainer>
          <S.DataTableBox>
            <S.TableHeader>
              <CustomTypography variant='label' color={corePalette.grey100}>
                USER
              </CustomTypography>
              <CustomTypography variant='label' color={corePalette.grey100}>
                STATUS
              </CustomTypography>
              <CustomTypography variant='label' color={corePalette.grey100}>
                GROUP
              </CustomTypography>
              <CustomTypography variant='label' color={corePalette.grey100}>
                APPLICATIONS
              </CustomTypography>
              <CustomTypography variant='label' color={corePalette.grey100}>
                STUDIES
              </CustomTypography>
            </S.TableHeader>

            {!loading && filteredUsers.length === 0 && (
              <S.EmptyState>
                <CustomTypography variant='bodyRegular' color={corePalette.grey100}>
                  No users found
                </CustomTypography>
              </S.EmptyState>
            )}

            {pagedUsers.map((user) => (
              <S.TableRow key={user.id} onClick={() => navigate(`users/${user.id}`)}>
                <S.UserCell>
                  <CustomAvatar
                    user={{
                      id: user.id,
                      azureId: user.id,
                      givenName: user.name?.split(' ')[0] ?? '',
                      familyName: user.name?.split(' ')[1] ?? '',
                      email: user.email,
                    }}
                    size='medium'
                  />
                  <S.UserInfo>
                    <CustomTypography variant='bodyRegular' fontWeight='medium'>
                      {user.name}
                    </CustomTypography>
                    <CustomTypography variant='bodySmall' color={corePalette.grey100}>
                      {user.email}
                    </CustomTypography>
                  </S.UserInfo>
                </S.UserCell>

                <S.StatusCell>{getStatusChip(user.status)}</S.StatusCell>

                <S.GroupCell
                  ref={(el: HTMLElement | null) => {
                    groupColumnRefs.current.set(user.id, el)
                  }}
                >
                  <ChipCell
                    items={user.groups ?? []}
                    getChipProps={(group) => ({
                      colour: corePalette.grey200,
                      backgroundColour: corePalette.grey30,
                    })}
                    maxWidth={360}
                  />
                </S.GroupCell>

                <S.ApplicationsCell>
                  <ChipCell
                    items={user.applications ?? []}
                    getChipProps={(app) => {
                      const icon = applicationIcons[app]
                      return {
                        colour: corePalette.grey200,
                        backgroundColour: corePalette.grey30,
                        icon: icon ? <Box component='img' src={icon.src} alt='' sx={icon.sx} /> : undefined,
                      }
                    }}
                    maxWidth={300}
                  />
                </S.ApplicationsCell>

                <S.StudiesCell>
                  <ChipCell
                    items={user.studies ?? []}
                    getChipProps={(study) => ({
                      colour: chipColours.chipGreyText,
                      backgroundColour: chipColours.chipGreyBg,
                    })}
                    maxWidth={280}
                  />

                  <IconButton size='small' onClick={(e) => handleMenuClick(e, user.id)}>
                    <EllipsisVertical />
                  </IconButton>
                </S.StudiesCell>
              </S.TableRow>
            ))}
          </S.DataTableBox>

          <S.TableFooter>
            <S.RowsPerPageContainer>
              <CustomTypography variant='bodySmall' color={corePalette.grey100}>
                Rows per page
              </CustomTypography>
              <FormControl size='small'>
                <Select
                  value={rowsPerPage}
                  onChange={(e) => setRowsPerPage(Number(e.target.value))}
                  sx={{ '& .MuiSelect-select': { padding: '0px 8px', fontSize: '14px' } }}
                >
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={20}>20</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                </Select>
              </FormControl>
            </S.RowsPerPageContainer>

            <Pagination
              count={Math.max(1, Math.ceil(filteredUsers.length / rowsPerPage))}
              page={currentPage}
              onChange={(_, page) => setCurrentPage(page)}
              shape='rounded'
              sx={{ '& .MuiPaginationItem-root': { fontSize: '14px', minWidth: '32px' } }}
            />
          </S.TableFooter>
        </S.TableContainer>
      </S.TableSection>

      {/* row menu */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        slotProps={{
          paper: {
            sx: {
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              alignSelf: 'stretch',
              backgroundColor: corePalette.white,
              boxShadow: '0px 0px 12px rgba(0,0,0,0.08)',
              '& .MuiMenuItem-root': {
                width: '100%',
                padding: '12px 16px',
                '&:hover': {
                  backgroundColor: corePalette.grey30,
                },
              },
            },
          },
        }}
      >
        <MenuItem onClick={() => handleUpdateUserStatus(selectedUserId!)}>
          <UserCheck size={16} style={{ marginRight: 8 }} />
          <CustomTypography variant='bodySmall'>{getUserStatus(selectedUserId!)}</CustomTypography>
        </MenuItem>

        <Divider sx={{ width: '100%', borderColor: corePalette.grey30, margin: 0 }} />

        <MenuItem onClick={() => handleEditUserGroups(selectedUserId!)}>
          <Pencil size={16} style={{ marginRight: 8 }} />
          <CustomTypography variant='bodySmall'>Edit user groups</CustomTypography>
        </MenuItem>
      </Menu>

      {/* filter menu */}
      <Menu
        anchorEl={filterAnchorEl}
        open={Boolean(filterAnchorEl)}
        onClose={closeFilterMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{ paper: { sx: { width: 385, borderRadius: 2 } } }}
      >
        <S.HeaderChips>
          {selectedFilters.map((f) => (
            <Chip
              key={f}
              label={f}
              onDelete={() => toggleFilter(f)}
              deleteIcon={<Box component='img' src={vectorSrc} sx={{ width: 12, height: 12 }} />}
              sx={{
                bgcolor: '#ECF0F3',
                border: '1px solid #CED8E2',
                borderRadius: '4px',
                color: '#273957',
                fontFamily: 'Roboto',
                fontSize: 12,
                fontWeight: 700,
                lineHeight: '130%',
                letterSpacing: '0.24px',
                textTransform: 'uppercase',
                height: 24,
                '.MuiChip-deleteIcon': { marginLeft: -0.5 },
              }}
            />
          ))}
        </S.HeaderChips>

        <Box display='flex' flexDirection='column' gap='16px' p='16px 20px' sx={{ maxHeight: 436, overflowY: 'auto' }}>
          {groups.map((group) => {
            const opt = group.name
            const selected = selectedFilters.includes(opt)
            return (
              <Box
                key={opt}
                display='flex'
                alignItems='center'
                gap='8px'
                height={24}
                px='8px'
                sx={{ borderRadius: '4px', backgroundColor: selected ? '#E8F8EF' : 'transparent' }}
              >
                <Checkbox
                  checked={selected}
                  onChange={() => toggleFilter(opt)}
                  sx={{ p: 0, '&.Mui-checked': { color: '#19A55F' } }}
                />
                <Box component='span' sx={{ fontFamily: 'Roboto', fontSize: 14, color: '#273957' }}>
                  {opt}
                </Box>
              </Box>
            )
          })}
        </Box>

        <S.MenuFooter>
          <S.CancelBtn onClick={closeFilterMenu}>Cancel</S.CancelBtn>
          <S.SaveBtn onClick={closeFilterMenu}>Save</S.SaveBtn>
        </S.MenuFooter>
      </Menu>

      {/* sort menu */}
      <Menu
        anchorEl={sortAnchorEl}
        open={Boolean(sortAnchorEl)}
        onClose={closeSortMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{ paper: { sx: { width: 385, borderRadius: 8 } } }}
      >
        <Box p='16px 20px' sx={{ maxHeight: 436, overflowY: 'auto' }}>
          <RadioGroup value={selectedSort} onChange={(e) => setSelectedSort(e.target.value)}>
            {[
              ['name', 'Name'],
              ['status', 'Status'],
            ].map(([val, label]) => (
              <FormControlLabel
                key={val}
                value={val}
                control={<Radio sx={{ p: 0, mr: '4px', '&.Mui-checked': { color: '#19A55F' } }} />}
                label={label}
                sx={{ gap: 0 }}
              />
            ))}
          </RadioGroup>
        </Box>

        <S.MenuFooter>
          <S.CancelBtn onClick={closeSortMenu}>Cancel</S.CancelBtn>
          <S.SaveBtn onClick={closeSortMenu}>Save</S.SaveBtn>
        </S.MenuFooter>
      </Menu>

      {/* Edit User Groups Modal */}
      <EditUserGroupsModal
        open={editModalOpen}
        anchorEl={groupColumnAnchorEl}
        onClose={() => {
          setEditModalOpen(false)
          setEditingUser(null)
          setGroupColumnAnchorEl(null)
        }}
        onSave={handleSaveUserGroups}
        currentGroups={editingUser?.groups ?? []}
        userId={editingUser?.id ?? ''}
      />
    </S.PageContainer>
  )
}

export default DashboardPage