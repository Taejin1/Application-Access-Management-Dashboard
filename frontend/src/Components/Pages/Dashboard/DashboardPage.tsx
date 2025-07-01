import type React from 'react'
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom';
import {
  Box,
  InputAdornment,
  OutlinedInput,
  IconButton,
  Menu,
  MenuItem,
  Pagination,
  Select,
  FormControl,
  styled,
  Checkbox,
  Radio,
  RadioGroup,
  FormControlLabel,
  Chip,
  Button,
  Divider
} from '@mui/material'
import { Search, SlidersHorizontal, ArrowUpDown, MoreHorizontal, UserCheck, Users, ChevronDown, EllipsisVertical, Pencil} from 'lucide-react'
import { CustomAvatar } from '../../Common/Avatar'
import CustomTypography from '../../Common/Typography'
import CustomChip from '../../Common/Chip'
import CustomButton from '../../Common/Button'
import { corePalette, chipColours } from '../../../Themes/colours'
import { NAVBAR_HEIGHT } from '../../../Constants/Common/Dimensions.constants'
import logoMiniSrc from '../../Icons/logo_mini.svg'
import geneSrc from '../../Icons/Gene.svg'
import vectorSrc from '../../Icons/Vector.svg'

// API request imports
import axios from 'axios'
import { ICommonResp } from '../../../Types/Common/Response.types'; 
import { IUser } from '../../../Types/User/User.types';
import { Group } from '../../../Types/Auth/Group.types';
import { Role } from '../../../Types/Auth/Role.types';
import { Scope } from '../../../Types/Auth/Scope.types';
import { IUserWithMetadata } from '../../../Types/User/User.types';
import { createGroupsClient } from '../../../Utils/SDK/Clients/Groups/Groups.client';
import { createRolesClient } from '../../../Utils/SDK/Clients/Roles/Roles.client';
import { createScopesClient } from '../../../Utils/SDK/Clients/Scopes/Scopes.client';
import { createSitesClient } from '../../../Utils/SDK/Clients/Sites/Sites.client';
import { createStudiesClient } from '../../../Utils/SDK/Clients/Studies/Studies.client';
import { createUsersClient } from '../../../Utils/SDK/Clients/Users/Users.client';
import { createApplicationsClient } from '../../../Utils/SDK/Clients/Applications/Applications.client';

// API request variables
const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3001/';
const axiosInstance = axios.create({ baseURL: BASE_URL });
const groupsClient = createGroupsClient(axiosInstance);
const rolesClient = createRolesClient(axiosInstance);
const scopesClient = createScopesClient(axiosInstance);
const usersClient = createUsersClient(axiosInstance);
const applicationsClient = createApplicationsClient(axiosInstance);
const exampleUserId = '0159803e-ce66-46aa-ac6a-a5a543f7feef';

const PageContainer = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  width: '100%',
  height: `calc(100vh - ${NAVBAR_HEIGHT}px)`,
  backgroundColor: corePalette.grey10,
})

const HeaderSection = styled(Box)({
  display: 'flex',
  width: '100vw',
  padding: '8px 32px',
  alignItems: 'center',
  borderRadius: '0 0 16px 16px',
  backgroundColor: corePalette.white,
  marginTop: 65,
})

const HeaderChips = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  padding: '4px',
  alignItems: 'center',
  gap: '4px',
  borderRadius: '1px',
  border: '1px solid #CED8E2',
  background: '#FFFFFF',
  minHeight: 40,

})

const CancelBtn = styled(Button)({
  display: 'flex',
  height: 32,
  padding: '12px 16px',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '4px',
  borderRadius: 90,
  minWidth: 77,
  background: '#ECF0F3',
  color: '#000000',
  textTransform: 'none'
})

const SaveBtn = styled(Button)({
  display: 'flex',
  height: 32,
  padding: '12px 16px',
  justifyContent: 'center',
  alignItems: 'center',
  gap: '4px',
  borderRadius: 90,
  minWidth: 64,
  background: '#FFDD57',
  color: '#000000',
  textTransform: 'none',
  '&:hover': { background: '#F5C940' }
})

const filterOptions = [
  'Admin',
  'Curator',
  'Clinician',
  'Viewer',
  'MTB Chair',
  'DAC',
  'PDTC',
  'Molecular Oncologist',
  'Clinical Fellow',
  'Cancer Geneticist',
  'Reviewer',
]

const MenuFooter = styled(Box)({
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
  padding: '16px',
  borderTop: '1px solid #ECF0F3',
})

const SearchInput = styled(OutlinedInput)({
  width: '380px',
  height: '40px',
  backgroundColor: corePalette.white,
  '& .MuiOutlinedInput-input': {
    padding: '4px 12px',
    fontSize: '14px',
    '&::placeholder': {
      color: corePalette.grey100,
    },
  },
  '& .MuiInputAdornment-root': { alignSelf: 'center' },
  '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
})

const FilterControls = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '12px',
  position: 'relative',
  paddingLeft: '12px',
  '&::before': {
    content: '""',
    position: 'absolute',
    left: 0,
    top: '4px',
    bottom: '4px',
    width: '1px',
    backgroundColor: corePalette.grey50,
  },
})

const TableSection = styled(Box)({
  display: 'flex',
  width: '100vw',
  padding: '16px 32px',
  flexDirection: 'column',
  alignItems: 'flex-start',
  gap: '32px',
  background: '#FFF',
  marginTop: 22,
})

const DataTableBox = styled(Box)({
  width: '100%',
  border: `1px solid ${corePalette.grey50}`,
  borderRadius: '8px',
  overflow: 'hidden',
});

const TableContainer = styled(Box)({
  flex: 1,
  backgroundColor: corePalette.white,
  border: 'none',
});

const TableHeader = styled(Box)({
  display: 'grid',
  gridTemplateColumns: '290px 90px 271px 367px 350px',
  backgroundColor: corePalette.white,
  borderBottom: `1px solid ${corePalette.grey50}`,
  height: 38,
  '& > *': {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    padding: '0 16px',
    '&:not(:last-child)::after': {
      content: '""',
      position: 'absolute',
      top: 0,
      bottom: 0,
      right: 0,
      width: 1,
      backgroundColor: corePalette.grey50,
    },
  },
});

const TableFooter = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  gap: '21px',
  padding: '16px 24px',
  backgroundColor: corePalette.white,
});

const TableRow = styled(Box)<{ isHovered?: boolean }>(({ isHovered }) => ({
  display: 'grid',
  gridTemplateColumns: '290px 90px 271px 367px 350px',
  padding: '12px 8px',
  borderBottom: `1px solid ${corePalette.grey30}`,
  backgroundColor: isHovered ? corePalette.grey10 : corePalette.white,
  cursor: 'pointer',
  transition: 'background-color 0.2s ease',
  '&:hover': { backgroundColor: corePalette.grey10 },
  '&:last-child': { borderBottom: 'none' },
}));


const UserCell = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '12px',
})

const UserInfo = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '2px',
})

const StatusCell = styled(Box)({
  display: 'flex',
  alignItems: 'center',
})

const GroupCell = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '8px',
  flexWrap: 'wrap',
})

const ApplicationsCell = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '8px',
  flexWrap: 'wrap',
})

const StudiesCell = styled(Box)({
  display: 'flex',
  flexDirection: 'row',
  alignItems: 'center',
  gap: '8px',
})

const RowsPerPageContainer = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
})

// Mock data for the table
const mockUsers = [
  {
    id: '1',
    name: 'Marie Wong-Erasmus',
    email: 'mwong-erasmus@ccia.org.au',
    avatar: 'url;https://example.com/avatar1.jpg',
    status: 'ACTIVE',
    groups: ['ADMIN', 'CURATOR', 'MTB CHAIR'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '2',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['CURATOR', 'MOLECULAR ONCOLOGIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '3',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['MTB CHAIR', 'CANCER GENETICIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '4',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['MTB CHAIR', 'CANCER GENETICIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '5',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['MTB CHAIR', 'CANCER GENETICIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '6',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['MTB CHAIR', 'CANCER GENETICIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
  {
    id: '7',
    name: 'Kamile Taouk',
    email: 'ktaouk@ccia.org.au',
    avatar: 'colour:#E06AD3;#F9C1F2;#FFFFFF',
    status: 'INACTIVE',
    groups: ['MTB CHAIR', 'CANCER GENETICIST'],
    applications: ['ZERO DASH', 'INSIGHTS', 'MTBNOTES'],
    studies: ['ZERO2', 'PRISM', 'TARGET', 'TELETHONKIDS'],
  },
]

export default function DashboardPage(): JSX.Element {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('')
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null)
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [filterAnchorEl, setFilterAnchorEl] = useState<null | HTMLElement>(null)
  const [sortAnchorEl, setSortAnchorEl] = useState<null | HTMLElement>(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [rowsPerPage, setRowsPerPage] = useState(20)
  const [selectedFilters, setSelectedFilters] = useState<string[]>([])
  const [selectedSort, setSelectedSort] = useState<string>("name")

//   // API request test useEffect
// useEffect(() => {
//     async function fetchAll() {
//       try {
//         console.log('🔍 Testing new API routes...');

//         // 1. Retrieve all applications
//       const allApplications = await applicationsClient.getAllApplications();
//       console.log('✅ Applications:', allApplications);

//       // 2. Retrieve all groups by user ID
//       const groupsByUserId = await groupsClient.getGroupsByUserId(exampleUserId);
//       console.log('✅ Groups by User ID:', groupsByUserId);

//       // 3. Retrieve applications with roles and scopes for a user
//       const userWithRolesAndScopes = await usersClient.getUserAppRoleScopes(exampleUserId);
//       console.log('✅ Applications with Roles and Scopes:', userWithRolesAndScopes);

//       // 3. Retrieve all user info with full name, email, status, groups, applications & studies 
//       const allUsersInfos = await usersClient.getAllUsersInfo();
//       console.log('✅ All Users Info:', allUsersInfos);

//         // Groups
//         // const groupsResp = await groupsClient.getAllGroups();
//         // setGroups(groupsResp);
//         // const groupUsersResp = await groupsClient.getUsersByGroupId(exampleGroupId);
//         // setGroupUsers(groupUsersResp);

//         // // Roles
//         // const rolesResp = await rolesClient.getAllRoles();
//         // setRoles(rolesResp);
//         // const roleUsersResp = await rolesClient.getUsersByRoleId(exampleRoleId);
//         // setRoleUsers(roleUsersResp);

//         // // Scopes
//         // const scopesResp = await scopesClient.getAllScopes();
//         // setScopes(scopesResp);
//         // const roleScopesResp = await scopesClient.getScopesByRoleId(exampleRoleId);
//         // setRoleScopes(roleScopesResp);

//         // Sites
//         // const sitesResp = await sitesClient.getAllSites();
//         // setSites(sitesResp);
//         // const siteUsersResp = await sitesClient.getUsersBySiteId(exampleSiteId);
//         // setSiteUsers(siteUsersResp);

//         // Studies
//         // const studiesResp = await studiesClient.getAllStudies();
//         // setStudies(studiesResp);
//         // const studyUsersResp = await studiesClient.getUsersByStudyId(exampleStudyId);
//         // setStudyUsers(studyUsersResp);

//         // Users
//         // const allUsersResp = await usersClient.getAllUsers();
//         // setAllUsers(allUsersResp);

//         // const currentUserResp = await usersClient.getCurrentUser();
//         // setCurrentUser(currentUserResp);

//         // const userByIdResp = await usersClient.getUserById(exampleUserId);
//         // setUserById(userByIdResp);

//         // const userByAzureIdResp = await usersClient.getUserByAzureId(exampleAzureUserId);
//         // setUserByAzureId(userByAzureIdResp);

//       } catch (error) {
//         console.error('API call failed:', error);
//       }
//     }

//     fetchAll();
//   }, []);

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>, userId: string) => {
    event.stopPropagation()
    setAnchorEl(event.currentTarget)
    setSelectedUserId(userId)
  }

  const handleMenuClose = () => {
    setAnchorEl(null)
    setSelectedUserId(null)
  }

  const applicationIcons: Record<string, { src: string; sx: object }> = {
    'ZERO DASH': {
      src: logoMiniSrc,
      sx: {
        width: 20,
        height: 20,
        aspectRatio: '1 / 1',
        borderRadius: '4.8px',
        border: '0.6px solid #FAFBFC',
        background: '#000000',
      },
    },
    INSIGHTS: {
      src: geneSrc,
      sx: {
        width: 20,
        height: 20,
      },
    },
    MTBNOTES: {
      src: logoMiniSrc,
      sx: {
        width: 20,
        height: 20,
        borderRadius: '4.8px',
        border: '0.6px solid #FAFBFC',
        background: '#FFF',
      },
    },
  }
  const openFilterMenu = (e: React.MouseEvent<HTMLElement>) =>
    setFilterAnchorEl(e.currentTarget)
  const closeFilterMenu = () => setFilterAnchorEl(null)

  const openSortMenu = (e: React.MouseEvent<HTMLElement>) =>
    setSortAnchorEl(e.currentTarget)
  const closeSortMenu = () => setSortAnchorEl(null)

  const toggleFilter = (option: string) =>
    setSelectedFilters((prev) =>
      prev.includes(option)
        ? prev.filter((o) => o !== option)
        : [...prev, option]
    )

  const getStatusChip = (status: string) => {
    if (status === 'ACTIVE') {
      return (
        <CustomChip
          label={status}
          colour={chipColours.chipGreenText}
          backgroundColour={chipColours.chipGreenBg}
          fontWeight='bold'
          size='small'
        />
      )
    }
    return (
      <CustomChip
        label={status}
        colour={corePalette.red200}
        backgroundColour={corePalette.red10}
        fontWeight='bold'
        size='small'
      />
    )
  }

  const getGroupChip = (group: string) => {
    const groupColors = {
      ADMIN: { text: chipColours.chipGreyText, bg: chipColours.chipGreyBg },
      CURATOR: { text: chipColours.chipGreyText, bg: chipColours.chipGreyBg },
      'MTB CHAIR': { text: chipColours.chipGreyText, bg: chipColours.chipGreyBg },
      'MOLECULAR ONCOLOGIST': { text: chipColours.chipGreyText, bg: chipColours.chipGreyBg },
      'CANCER GENETICIST': { text: chipColours.chipGreyText, bg: chipColours.chipGreyBg },
    }

    const colors = groupColors[group as keyof typeof groupColors] || {
      text: chipColours.chipGreyText,
      bg: chipColours.chipGreyBg,
    }

    return (
      <CustomChip
        key={group}
        label={group}
        colour={colors.text}
        backgroundColour={colors.bg}
        fontWeight='medium'
        size='small'
      />
    )
  }

  const getApplicationChip = (app: string) => {
    const icon = applicationIcons[app]
    return (
      <CustomChip
        key={app}
        colour={chipColours.chipGreyText}
        backgroundColour={chipColours.chipGreyBg}
        fontWeight='medium'
        size='small'
        label={
          <Box display='flex' alignItems='center' gap='4px'>
            {icon && (
              <Box
                component='img'
                src={icon.src}
                alt=''
                sx={icon.sx}
              />
            )}
            {app}
          </Box>
        }
      />
    )
  }

  return (
    <PageContainer>
      <HeaderSection>
        <SearchInput
          placeholder='Search Users'
          value={searchValue}
          onChange={(e) => setSearchValue(e.target.value)}
          startAdornment={
            <InputAdornment position='start'>
              <Search size={20} color='#000000' />
            </InputAdornment>
          }
        />

        <FilterControls>
          <CustomButton
            variant='outline'
            size='small'
            label='Filter'
            sx={{ border: 'none', color: '#000000' }} 
            onClick={openFilterMenu} 
            startIcon={<SlidersHorizontal size={16} color='#000000' />}
            endIcon={
              <Box component='span' sx={{ color: '#000000' }}>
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
              <Box component='span' sx={{ color: '#000000' }}>
                <ChevronDown size={16} color='#000000' />
              </Box>
            }
          />
        </FilterControls>
      </HeaderSection>
      <TableSection>           
        <TableContainer>
          <DataTableBox>
          <TableHeader>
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
          </TableHeader>
          {mockUsers.map((user, index) => (
            
            <TableRow 
              key={user.id}
              onClick={() => navigate(`users/${user.id}`)}>
              <UserCell>
                <CustomAvatar
                  user={{
                    id: user.id,
                    azureId: user.id,
                    givenName: user.name.split(' ')[0],
                    familyName: user.name.split(' ')[1] || '',
                    email: user.email,
                    avatar: user.avatar,
                  }}
                  size='medium'
                />
                <UserInfo>
                  <CustomTypography variant='bodyRegular' fontWeight='medium'>
                    {user.name}
                  </CustomTypography>
                  <CustomTypography variant='bodySmall' color={corePalette.grey100}>
                    {user.email}
                  </CustomTypography>
                </UserInfo>
              </UserCell>

              <StatusCell>{getStatusChip(user.status)}</StatusCell>

              <GroupCell>
                {user.groups.slice(0, 2).map((group) => getGroupChip(group))}
                {user.groups.length > 2 && (
                  <CustomChip
                    label={`+${user.groups.length - 2}`}
                    colour={corePalette.grey100}
                    backgroundColour={corePalette.grey30}
                    fontWeight='medium'
                    size='small'
                  />
                )}
              </GroupCell>

              <ApplicationsCell>
                {user.applications.slice(0, 3).map((app) => getApplicationChip(app))}
                {user.applications.length > 3 && (
                  <CustomChip
                    label={`+${user.applications.length - 3}`}
                    colour={corePalette.grey100}
                    backgroundColour={corePalette.grey30}
                    fontWeight='medium'
                    size='small'
                  />
                )}
              </ApplicationsCell>

             <StudiesCell>
              {user.studies.slice(0, 4).map((study) => (
                <CustomChip
                  key={study}
                  label={study}
                  colour={chipColours.chipGreyText}
                  backgroundColour={chipColours.chipGreyBg}
                  fontWeight='medium'
                  size='small'
                />
              ))}
              {user.studies.length > 4 && (
                <CustomChip
                  label={`+${user.studies.length - 4}`}
                  colour={corePalette.grey100}
                  backgroundColour={corePalette.grey30}
                  fontWeight='medium'
                  size='small'
                />
              )}

              <IconButton
                size='small'
                onClick={(e) => handleMenuClick(e, user.id)}
                >
                <EllipsisVertical/>
              </IconButton>
            </StudiesCell>
            </TableRow>
          ))}
          </DataTableBox>
            <TableFooter>
              <RowsPerPageContainer>
                <CustomTypography variant='bodySmall' color={corePalette.grey100}>
                  Rows per page
                </CustomTypography>
                <FormControl size='small'>
                  <Select
                    value={rowsPerPage}
                    onChange={(e) => setRowsPerPage(Number(e.target.value))}
                    sx={{
                      '& .MuiSelect-select': {
                        padding: '0px 8px',
                        fontSize: '14px',
                      },
                    }}
                  >
                    <MenuItem value={10}>10</MenuItem>
                    <MenuItem value={20}>20</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                  </Select>
                </FormControl>
              </RowsPerPageContainer>

              <Pagination
                count={10}
                page={currentPage}
                onChange={(_, page) => setCurrentPage(page)}
                shape='rounded'
                sx={{
                  '& .MuiPaginationItem-root': {
                    fontSize: '14px',
                    minWidth: '32px',
                  },
                }}
              />
          </TableFooter>
        </TableContainer>
      </TableSection>

      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleMenuClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        slotProps={{
          paper: { 
            sx: { 
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
              alignSelf: 'stretch',
              backgroundColor: corePalette.white,
              boxShadow: '0px 0px 12px rgba(0, 0, 0, 0.08)',
            }
          }
        }}
      >
        <MenuItem onClick={handleMenuClose}>
          <UserCheck size={16} style={{ marginRight: '8px' }} />
          <CustomTypography variant='bodySmall'>Activate user</CustomTypography>
        </MenuItem>
        
        <Divider sx={{ width: '100%', borderColor: corePalette.grey30}} />

        <MenuItem onClick={handleMenuClose}>
          <Pencil size={16} style={{ marginRight: '8px' }} />
          <CustomTypography variant='bodySmall'>Edit user groups</CustomTypography>
        </MenuItem>
      </Menu>
      {/* Filter dropdown menu */}
      <Menu
        anchorEl={filterAnchorEl}
        open={Boolean(filterAnchorEl)}
        onClose={closeFilterMenu}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        slotProps={{ paper: { sx: { width: 385, borderRadius: 2 } } }}
      >
        <HeaderChips>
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
                '.MuiChip-deleteIcon': { marginLeft: -0.5 }
              }}
            />
          ))}
        </HeaderChips>

        <Box display='flex' flexDirection='column' gap='16px' p='16px 20px' sx={{ maxHeight: 436, overflowY: 'auto' }}>
          {filterOptions.map((opt) => {
            const selected = selectedFilters.includes(opt)
            return (
              <Box
                key={opt}
                display='flex'
                alignItems='center'
                gap='8px'
                height={24}
                px='8px'
                sx={{
                  borderRadius: '4px',
                  backgroundColor: selected ? '#E8F8EF' : 'transparent',
                }}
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

        <MenuFooter>
          <CancelBtn onClick={closeFilterMenu}>Cancel</CancelBtn>
          <SaveBtn onClick={closeFilterMenu}>Save</SaveBtn>
        </MenuFooter>
      </Menu>
      {/*Sort by menu*/}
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
              ['date', 'Date added'],
            ].map(([val, label]) => (
              <FormControlLabel
                key={val}
                value={val}
                control={
                  <Radio
                    sx={{
                      p: 0,
                      mr: '4px',
                      '&.Mui-checked': { color: '#19A55F' },
                    }}
                  />
                }
                label={label}
                sx={{ gap: 0 }}
              />
            ))}
          </RadioGroup>
        </Box>

        <MenuFooter>
          <CancelBtn onClick={closeSortMenu}>Cancel</CancelBtn>
          <SaveBtn onClick={closeSortMenu}>Save</SaveBtn>
        </MenuFooter>
      </Menu>
    </PageContainer>
  )
}
