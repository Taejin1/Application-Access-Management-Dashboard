import type React from 'react';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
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
  IconButton,
  Divider,
} from '@mui/material';
import {
  Search,
  SlidersHorizontal,
  ArrowDownUp,
  ChevronDown,
  EllipsisVertical,
  UserCheck,
  Pencil,
} from 'lucide-react';

import * as S from './DashboardStyles';
import { applicationIcons, vectorSrc, corePalette, chipColours } from './dashboardConstants';
import { usersClient, groupsClient } from '../apiClients';
import { CustomAvatar } from '../../Common/Avatar';
import CustomTypography from '../../Common/Typography';
import CustomChip from '../../Common/Chip';
import CustomButton from '../../Common/Button';
import EditUserGroupsModal from './EditUserGroupsModal';
import ChipCell from './ChipCell';
import useUserFilters, { SortField } from './useUserFilters';
import { IUser } from '../../../Types/User/User.types';
import { ScrollableSection } from '../../Common/ScrollableSection';
import GroupChipsTooltip from './ChipsTooltip';
const DashboardPage: React.FC = (): JSX.Element => {
  const navigate = useNavigate();

  const [searchValue, setSearchValue] = useState('');
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [filterAnchorEl, setFilterAnchorEl] = useState<null | HTMLElement>(null);
  const [sortAnchorEl, setSortAnchorEl] = useState<null | HTMLElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [tempFilters, setTempFilters] = useState<string[]>([]);
  const [selectedSort, setSelectedSort] = useState<'fullName' | 'status' | 'name'>('fullName');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');
  const [tempSort, setTempSort] = useState<'fullName' | 'status' | 'name'>(selectedSort);
  const [tempSortDirection, setTempSortDirection] = useState<'asc' | 'desc'>(sortDirection);

  const [users, setUsers] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [editingUser, setEditingUser] = useState<any>(null);
  const [groupColumnAnchorEl, setGroupColumnAnchorEl] = useState<null | HTMLElement>(null);

  const [menuStatusLabel, setMenuStatusLabel] = useState('');

  // Map of refs to each user's group column, for the EditUserGroupsModal
  const groupColumnRefs = useRef<Map<string, HTMLElement | null>>(new Map());

  useEffect(() => {
    async function fetchData() {
      setLoading(true);
      try {
        const [allUsersInfos] = await Promise.all([usersClient.getAllUsersInfo()]);
        setUsers(allUsersInfos);
        const allGroups = await groupsClient.getAllGroups();
        setGroups(allGroups);
      } catch (error) {
        console.error('API call failed:', error);
      }
      setLoading(false);
    }
    fetchData();
  }, []);

  const { pagedUsers, totalCount, pageCount } = useUserFilters({
    rawUsers: users,
    searchValue,
    selectedFilters,
    sortField: selectedSort as SortField,
    sortDirection,
    currentPage,
    rowsPerPage,
  });

  // Open the 3-dot menu for a specific user
  const handleMenuClick = (e: React.MouseEvent<HTMLElement>, userId: string) => {
    e.stopPropagation();
    setAnchorEl(e.currentTarget);
    setSelectedUserId(userId);
    setMenuStatusLabel(getUserStatus(userId));
  };

  // Close the 3-dot menu
  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedUserId(null);
  };

  // Convert DB group names to frontend display names
  const openFilterMenu = (e: React.MouseEvent<HTMLElement>) => {
    setTempFilters(selectedFilters);
    setFilterAnchorEl(e.currentTarget);
  };

  const closeFilterMenu = () => setFilterAnchorEl(null);

  // Open the sort menu
  const openSortMenu = (e: React.MouseEvent<HTMLElement>) => {
    setTempSort(selectedSort);
    setTempSortDirection(sortDirection);
    setSortAnchorEl(e.currentTarget);
  };

  const closeSortMenu = () => setSortAnchorEl(null);

  // Toggle filters inside the filter popup (doesn't apply until saved)
  const toggleTempFilter = (opt: string) =>
    setTempFilters((prev) => (prev.includes(opt) ? prev.filter((o) => o !== opt) : [...prev, opt]));

  // Determine status action for user (toggle between activate/deactivate)
  const getUserStatus = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) {
      if (user.status === 'Active') {
        return 'Deactivate user';
      } else {
        return 'Activate user';
      }
    } else {
      return 'User not found';
    }
  };

  // Call the PUT request to update the user status, refresh the users list and close the menu
  const handleUpdateUserStatus = async (userId: string) => {
    try {
      await usersClient.updateUserStatus(userId);
      const updatedUsers = await usersClient.getAllUsersInfo();
      setUsers(updatedUsers);

      handleMenuClose();
    } catch (error) {
      console.error('Failed to update user status:', error);
    }
  };

  // Renders coloured chips for user status
  const getStatusChip = (status: string) => {
    const baseColour = status === 'Active' ? chipColours.chipGreenText : chipColours.chipRedText;
    const baseBg = status === 'Active' ? chipColours.chipGreenBg : chipColours.chipRedBg;

    return (
      <CustomChip
        tooltipText={status}
        colour={baseColour}
        backgroundColour={baseBg}
        size="small"
        sx={{
          '&[aria-describedby]': { color: corePalette.white },
          '&[aria-describedby] .MuiChip-label': { color: corePalette.white },
          '&[aria-describedby] .MuiChip-label .MuiTypography-root': { color: corePalette.white },
        }}
        label={
          <CustomTypography variant="label" fontWeight="bold" sx={{ color: baseColour }}>
            {status}
          </CustomTypography>
        }
      />
    );
  };

  // Save the selected user groups from the EditUserGroupsModal
  const handleSaveUserGroups = async (selectedGroups: string[]) => {
    if (!editingUser) return;

    try {
      const updatedUsers = users.map((user) =>
        user.id === editingUser.id ? { ...user, groups: selectedGroups } : user,
      );
      setUsers(updatedUsers);

      console.log(`Updated groups for ${editingUser.name}:`, selectedGroups);
    } catch (error) {
      console.error('Failed to update user groups:', error);
    }
  };

  // Opens the EditUserGroupsModal modal and anchors it to the correct table cell
  const handleEditUserGroups = (userId: string) => {
    const user = users.find((u) => u.id === userId);
    if (user) {
      setEditingUser(user);
      // Get the group column element for this specific user
      const groupColumnEl = groupColumnRefs.current.get(userId);
      setGroupColumnAnchorEl(groupColumnEl || null);
      setEditModalOpen(true);
    }
    handleMenuClose();
  };

  // render
  return (
    <S.PageContainer>
      {/* header */}
      <S.HeaderSection>
        <S.SearchInput
          placeholder="Search Users"
          value={searchValue}
          onChange={(e) => {
            setSearchValue(e.target.value);
            setCurrentPage(1);
          }}
          startAdornment={
            <InputAdornment position="start">
              <Search size={24} color="#000000" />
            </InputAdornment>
          }
        />

        <S.FilterControls>
          <CustomButton
            variant="outline"
            size="small"
            label="Filter"
            sx={{ border: 'none', color: '#000' }}
            onClick={openFilterMenu}
            startIcon={<SlidersHorizontal size={20} color="#000000" />}
            endIcon={<ChevronDown size={24} color="#000000" />}
          />
          <CustomButton
            variant="outline"
            size="small"
            label="Sort by"
            sx={{ border: 'none', color: '#000' }}
            onClick={openSortMenu}
            startIcon={<ArrowDownUp size={20} color="#000000" />}
            endIcon={<ChevronDown size={24} color="#000000" />}
          />
        </S.FilterControls>
      </S.HeaderSection>

      {/* table */}
      <S.TableSection>
        <S.TableContainer>
          <S.DataTableBox>
            <S.TableHeader>
              <CustomTypography variant="label" color={corePalette.grey100}>
                USER
              </CustomTypography>
              <CustomTypography variant="label" color={corePalette.grey100}>
                STATUS
              </CustomTypography>
              <CustomTypography variant="label" color={corePalette.grey100}>
                GROUP
              </CustomTypography>
              <CustomTypography variant="label" color={corePalette.grey100}>
                APPLICATIONS
              </CustomTypography>
              <CustomTypography variant="label" color={corePalette.grey100}>
                STUDIES
              </CustomTypography>
            </S.TableHeader>

            {!loading && totalCount === 0 && (
              <S.EmptyState>
                <CustomTypography variant="bodyRegular" color={corePalette.grey100}>
                  No users found
                </CustomTypography>
              </S.EmptyState>
            )}

            {pagedUsers.map((u: any) => {
              const [givenName = '', familyName = ''] = (u.fullName ?? '').split(' ');
              const avatarUser: IUser = {
                id: u.id,
                email: u.email,
                azureId: u.id,
                avatar: u.avatar,
                givenName,
                familyName,
              };

              return (
                <S.TableRow key={u.id} onClick={() => navigate(`users/${u.id}`)}>
                  <S.UserCell>
                    <CustomAvatar user={avatarUser} size="medium" />
                    <S.UserInfo>
                      <CustomTypography variant="bodyRegular" fontWeight="medium">
                        {u.fullName}
                      </CustomTypography>
                      <CustomTypography variant="bodySmall" color={corePalette.grey100}>
                        {u.email}
                      </CustomTypography>
                    </S.UserInfo>
                  </S.UserCell>

                  <S.StatusCell>{getStatusChip(u.status)}</S.StatusCell>

                  <S.GroupCell
                    ref={(el: HTMLElement | null) => {
                      groupColumnRefs.current.set(u.id, el);
                    }}
                  >
                    <GroupChipsTooltip groups={u.groups ?? []}>
                      <div style={{ display: 'block', width: '100%' }}>
                        <ChipCell
                          items={u.groups ?? []}
                          getChipProps={() => ({
                            colour: corePalette.grey200,
                            backgroundColour: corePalette.grey30,
                          })}
                        />
                      </div>
                    </GroupChipsTooltip>
                  </S.GroupCell>
                  <S.ApplicationsCell>
                    <GroupChipsTooltip
                      groups={u.applications ?? []}
                      titleText="APPLICATIONS"
                      getChipProps={(app) => {
                        const key = app.trim().toUpperCase();
                        const iconEntry = applicationIcons[key];
                        return {
                          colour: corePalette.grey200,
                          backgroundColour: corePalette.grey30,
                          icon: iconEntry ? (
                            <Box component="img" src={iconEntry.src} alt={app} sx={iconEntry.sx} />
                          ) : undefined,
                        };
                      }}
                    >
                      <div style={{ display: 'block', width: '100%' }}>
                        <ChipCell
                          items={u.applications ?? []}
                          getChipProps={(app) => {
                            const key = app.trim().toUpperCase();
                            const iconEntry = applicationIcons[key];
                            return {
                              colour: corePalette.grey200,
                              backgroundColour: corePalette.grey30,
                              icon: iconEntry ? (
                                <Box
                                  component="img"
                                  src={iconEntry.src}
                                  alt={app}
                                  sx={iconEntry.sx}
                                />
                              ) : undefined,
                            };
                          }}
                        />
                      </div>
                    </GroupChipsTooltip>
                  </S.ApplicationsCell>

                  <S.StudiesCell>
                    <GroupChipsTooltip groups={u.studies ?? []} titleText="STUDIES">
                      <div style={{ display: 'block', width: '100%' }}>
                        <ChipCell
                          items={u.studies ?? []}
                          reserveRightPx={15} // hides earlier to avoid overlap with the ellipsis on rare zoom sizes
                          getChipProps={() => ({
                            colour: chipColours.chipGreyText,
                            backgroundColour: chipColours.chipGreyBg,
                          })}
                        />
                      </div>
                    </GroupChipsTooltip>

                    <IconButton size="small" onClick={(e) => handleMenuClick(e, u.id)}>
                      <EllipsisVertical />
                    </IconButton>
                  </S.StudiesCell>
                </S.TableRow>
              );
            })}
          </S.DataTableBox>

          <S.TableFooter>
            <S.RowsPerPageContainer>
              <CustomTypography fontSize={12} fontWeight={500} color={corePalette.offBlack100}>
                Rows per page
              </CustomTypography>

              <FormControl sx={{ width: 100, height: 40 }}>
                <Select
                  value={rowsPerPage}
                  onChange={(e) => setRowsPerPage(Number(e.target.value))}
                  sx={{
                    '& .MuiSelect-select': { padding: '0px 8px', fontSize: '14px' },
                    '& .MuiSelect-icon': { color: corePalette.offBlack200 },
                  }}
                  MenuProps={{
                    slotProps: {
                      paper: {
                        sx: {
                          '& .MuiMenu-list': {
                            p: 0,
                          },
                        },
                      },
                    },
                  }}
                >
                  <MenuItem value={10}>10</MenuItem>
                  <MenuItem value={20}>20</MenuItem>
                  <MenuItem value={50}>50</MenuItem>
                </Select>
              </FormControl>
            </S.RowsPerPageContainer>

            <Pagination
              count={pageCount}
              page={currentPage}
              onChange={(_, page) => setCurrentPage(page)}
              shape="rounded"
              sx={{
                '& .MuiPaginationItem-root': {
                  fontSize: '14px',
                  fontWeight: '500',
                  color: corePalette.grey200,
                  minWidth: '32px',
                },
                '& .MuiSvgIcon-root': { color: corePalette.offBlack200 },
              }}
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
              width: '191px',
              flexDirection: 'column',
              alignItems: 'flex-start',
              alignSelf: 'stretch',
              borderRadius: '8px',
              backgroundColor: corePalette.white,
              boxShadow: '0 4px 24px 0 rgba(18, 47, 92, 0.12)',
              '& .MuiMenu-list': {
                p: 0,
                width: '100%',
              },
              '& .MuiMenu-list .MuiDivider-root': { my: 0 },
              '& .MuiMenuItem-root': {
                width: '100%',
                padding: '10px 8px',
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
          <CustomTypography variant="bodySmall">{menuStatusLabel}</CustomTypography>
        </MenuItem>

        <Divider sx={{ width: '100%', borderColor: corePalette.grey30, my: 0 }} />

        <MenuItem onClick={() => handleEditUserGroups(selectedUserId!)}>
          <Pencil size={16} style={{ marginRight: 8 }} />
          <CustomTypography variant="bodySmall">Edit user groups</CustomTypography>
        </MenuItem>
      </Menu>

      {/* filter menu */}
      <Menu
        anchorEl={filterAnchorEl}
        open={Boolean(filterAnchorEl)}
        onClose={closeFilterMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{
          paper: {
            sx: { width: 385, borderRadius: 2, padding: '8px 0', '& .MuiMenu-list': { p: 0 } },
          },
        }}
      >
        {/* Header shows tempFilters immediately as you click but only changes on save*/}
        <S.HeaderChips>
          {tempFilters.length === 0 ? (
            <CustomTypography variant="bodySmall" color={corePalette.grey100}>
              No groups selected
            </CustomTypography>
          ) : (
            tempFilters.map((f) => (
              <CustomChip
                key={f}
                label={f}
                onDelete={() => toggleTempFilter(f)}
                deleteIcon={<Box component="img" src={vectorSrc} sx={{ width: 14, height: 14 }} />}
                size="small"
                sx={{ gap: '4px' }}
                colour={corePalette.offBlack100}
                backgroundColour={corePalette.grey30}
              />
            ))
          )}
        </S.HeaderChips>

        <ScrollableSection style={{ maxHeight: 276, marginBottom: 8, padding: '0px 8px' }}>
          <Box display="flex" flexDirection="column" gap="4px">
            {groups.map((group) => {
              const checked = tempFilters.includes(group.name);
              return (
                <Box
                  key={group.name}
                  display="flex"
                  alignItems="center"
                  gap="8px"
                  height={36}
                  px="8px"
                  onClick={() => toggleTempFilter(group.name)}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      toggleTempFilter(group.name);
                    }
                  }}
                  role="checkbox"
                  aria-checked={checked}
                  tabIndex={0}
                  sx={{
                    mr: '4px',
                    width: '100%',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    userSelect: 'none',
                    backgroundColor: checked ? '#E8F8EF' : 'transparent',
                    '&:hover': { backgroundColor: checked ? '#E3F3EA' : corePalette.grey10 },
                  }}
                >
                  <Checkbox
                    checked={checked}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => toggleTempFilter(group.name)}
                    sx={{ p: 0, '&.Mui-checked': { color: '#19A55F' } }}
                    inputProps={{ 'aria-label': group.name }}
                  />

                  <CustomTypography variant="bodySmall" fontWeight="default">
                    {group.name}
                  </CustomTypography>
                </Box>
              );
            })}
          </Box>
        </ScrollableSection>

        <S.MenuFooter>
          <S.CancelBtn variant="subtle" size="small" onClick={closeFilterMenu} label="Cancel" />
          <S.SaveBtn
            onClick={() => {
              setSelectedFilters(tempFilters);
              setCurrentPage(1);
              closeFilterMenu();
            }}
            label="Save"
            variant="bold"
            size="small"
          />
        </S.MenuFooter>
      </Menu>

      {/* sort menu */}
      <Menu
        anchorEl={sortAnchorEl}
        open={Boolean(sortAnchorEl)}
        onClose={closeSortMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{ paper: { sx: { width: 385, borderRadius: 2 } } }}
      >
        <ScrollableSection style={{ maxHeight: 276, marginBottom: 8, padding: '12px' }}>
          <Box>
            <RadioGroup
              value={tempSort}
              onChange={(e) => setTempSort(e.target.value as 'fullName' | 'status' | 'name')}
            >
              {[
                ['fullName', 'Name'],
                ['status', 'Status'],
              ].map(([val, label]) => (
                <FormControlLabel
                  key={val}
                  value={val}
                  control={
                    <Radio sx={{ p: 0, mr: '4px', '&.Mui-checked': { color: '#19A55F' } }} />
                  }
                  label={label}
                  sx={{ gap: 0 }}
                />
              ))}
            </RadioGroup>

            <Box mt={2} mb={1}>
              <CustomTypography variant="label" color={corePalette.grey100}>
                Order
              </CustomTypography>
            </Box>
            <RadioGroup
              row
              value={tempSortDirection}
              onChange={(e) => setTempSortDirection(e.target.value as 'asc' | 'desc')}
            >
              <FormControlLabel
                value="asc"
                control={<Radio sx={{ p: 0, mr: '-4px', '&.Mui-checked': { color: '#19A55F' } }} />}
                label="Ascending"
              />
              <FormControlLabel
                value="desc"
                control={<Radio sx={{ p: 0, mr: '-4px', '&.Mui-checked': { color: '#19A55F' } }} />}
                label="Descending"
              />
            </RadioGroup>
          </Box>
        </ScrollableSection>

        <S.MenuFooter>
          <S.CancelBtn
            variant="subtle"
            size="small"
            onClick={closeSortMenu}
            label="Cancel"
          ></S.CancelBtn>
          <S.SaveBtn
            onClick={() => {
              setSelectedSort(tempSort);
              setCurrentPage(1);
              setSortDirection(tempSortDirection);
              closeSortMenu();
            }}
            label="Save"
            variant="bold"
            size="small"
          ></S.SaveBtn>
        </S.MenuFooter>
      </Menu>

      {/* Edit User Groups Modal */}
      <EditUserGroupsModal
        open={editModalOpen}
        anchorEl={groupColumnAnchorEl}
        onClose={() => {
          setEditModalOpen(false);
          setEditingUser(null);
          setGroupColumnAnchorEl(null);
        }}
        onSave={handleSaveUserGroups}
        currentGroups={editingUser?.groups ?? []}
        userId={editingUser?.id}
      />
    </S.PageContainer>
  );
};

export default DashboardPage;
