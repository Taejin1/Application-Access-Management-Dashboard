<<<<<<< HEAD
import { Routes, Route } from 'react-router-dom';
import LoginPage from './Components/Pages/Login/LoginPage';
import DashboardPage from './Components/Pages/Dashboard/DashboardPage';

export default function App(): JSX.Element {
=======
import { SnackbarKey, enqueueSnackbar } from 'notistack';
import {
  Box, Dialog, DialogActions, DialogContent, DialogTitle, IconButton,
} from '@mui/material';
import { AddRounded, CloseRounded, ExpandMoreRounded } from '@mui/icons-material';
import { useState, useEffect } from 'react';
import { chipColours, corePalette, significanceColours } from './Themes/colours';
import InfiniteScrollSection from './Components/Common/InfiniteScrollSection';
import { CustomTabs } from './Components/Common/Tabs';
import CustomTypography from './Components/Common/Typography';
import CustomButton from './Components/Common/Button';
import LoadingAnimation from './Components/Animations/LoadingAnimation';
import { ScrollableSection } from './Components/Common/ScrollableSection';
import CustomChip from './Components/Common/Chip';
import { CustomAvatar } from './Components/Common/Avatar';

import axios from 'axios'
import { ICommonResp } from './Types/Common/Response.types'; 
import { IUser } from './Types/User/User.types';
import { Group } from './Types/Auth/Group.types';
import { Role } from './Types/Auth/Role.types';
import { Scope } from './Types/Auth/Scope.types';
import { IUserWithMetadata } from './Types/User/User.types';

import { createGroupsClient } from './Utils/SDK/Clients/Groups/Groups.client';
import { createRolesClient } from './Utils/SDK/Clients/Roles/Roles.client';
import { createScopesClient } from './Utils/SDK/Clients/Scopes/Scopes.client';
import { createSitesClient } from './Utils/SDK/Clients/Sites/Sites.client';
import { createStudiesClient } from './Utils/SDK/Clients/Studies/Studies.client';
import { createUsersClient } from './Utils/SDK/Clients/Users/Users.client';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3001/';

const axiosInstance = axios.create({ baseURL: BASE_URL });

const groupsClient = createGroupsClient(axiosInstance);
const rolesClient = createRolesClient(axiosInstance);
const scopesClient = createScopesClient(axiosInstance);
// const sitesClient = createSitesClient(axiosInstance);
// const studiesClient = createStudiesClient(axiosInstance);
const usersClient = createUsersClient(axiosInstance);

const exampleUserId = '0159803e-ce66-46aa-ac6a-a5a543f7feef';
const exampleAzureUserId = 'e89a84a8-579d-4940-a6ad-fa3df2b1c491';
const exampleGroupId = 'df6b0414-cf9d-4b23-bf8a-ebaaccbcdb9c'; // Admin Group
const exampleRoleId = 'df6b0414-cf9d-4b23-bf8a-ebaaccbcdb9c'; // ZeroDash Admin
const exampleSiteId = ''; // none in dunmp file
const exampleStudyId = ''; // none in dump file

/**
 *  NOTE
 *
 *  This Token component is meant only for visualising the colour palette in the theme.
 *  It, along with all the content below, is intended for demonstration only, and
 *  should be removed when this repo is forked.
 */
function Token({
  colour,
}: {
  colour: string,
}): JSX.Element {
>>>>>>> origin/main
  return (
    <Routes>
      <Route path='/' element={<LoginPage />} />
      <Route path='/login' element={<LoginPage />} />
      <Route path='/dashboard' element={<DashboardPage />} />
    </Routes>
  );
<<<<<<< HEAD
}
=======
}

function App(): JSX.Element {
  const [open, setOpen] = useState<boolean>(false);

  // States to hold responses
  const [groups, setGroups] = useState<ICommonResp<Group>[]>([]);
  const [groupUsers, setGroupUsers] = useState<IUser[]>([]);

  const [roles, setRoles] = useState<ICommonResp<Role>[]>([]);
  const [roleUsers, setRoleUsers] = useState<IUser[]>([]);

  const [scopes, setScopes] = useState<ICommonResp<Scope>[]>([]);
  const [roleScopes, setRoleScopes] = useState<ICommonResp<Scope>[]>([]);

  // const [sites, setSites] = useState<ICommonResp<string>[]>([]);
  // const [siteUsers, setSiteUsers] = useState<IUser[]>([]);

  // const [studies, setStudies] = useState<ICommonResp<string>[]>([]);
  // const [studyUsers, setStudyUsers] = useState<IUser[]>([]);

  const [allUsers, setAllUsers] = useState<IUserWithMetadata[]>([]);
  const [currentUser, setCurrentUser] = useState<IUserWithMetadata | null>(null);
  const [userById, setUserById] = useState<IUserWithMetadata | null>(null);
  const [userByAzureId, setUserByAzureId] = useState<IUserWithMetadata | null>(null);

  useEffect(() => {
    async function fetchAll() {
      try {
        // Groups
        const groupsResp = await groupsClient.getAllGroups();
        setGroups(groupsResp);
        const groupUsersResp = await groupsClient.getUsersByGroupId(exampleGroupId);
        setGroupUsers(groupUsersResp);

        // Roles
        const rolesResp = await rolesClient.getAllRoles();
        setRoles(rolesResp);
        const roleUsersResp = await rolesClient.getUsersByRoleId(exampleRoleId);
        setRoleUsers(roleUsersResp);

        // Scopes
        const scopesResp = await scopesClient.getAllScopes();
        setScopes(scopesResp);
        const roleScopesResp = await scopesClient.getScopesByRoleId(exampleRoleId);
        setRoleScopes(roleScopesResp);

        // Sites
        // const sitesResp = await sitesClient.getAllSites();
        // setSites(sitesResp);
        // const siteUsersResp = await sitesClient.getUsersBySiteId(exampleSiteId);
        // setSiteUsers(siteUsersResp);

        // Studies
        // const studiesResp = await studiesClient.getAllStudies();
        // setStudies(studiesResp);
        // const studyUsersResp = await studiesClient.getUsersByStudyId(exampleStudyId);
        // setStudyUsers(studyUsersResp);

        // Users
        const allUsersResp = await usersClient.getAllUsers();
        setAllUsers(allUsersResp);

        const currentUserResp = await usersClient.getCurrentUser();
        setCurrentUser(currentUserResp);

        const userByIdResp = await usersClient.getUserById(exampleUserId);
        setUserById(userByIdResp);

        const userByAzureIdResp = await usersClient.getUserByAzureId(exampleAzureUserId);
        setUserByAzureId(userByAzureIdResp);

      } catch (error) {
        console.error('API call failed:', error);
      }
    }

    fetchAll();
  }, []);

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="flex-start"
      justifyContent="flex-start"
      height="100%"
      paddingLeft="24px"
      paddingTop="24px"
      gap="24px"
    >
      <div style={{ padding: 20 }}>
        <h2>Groups</h2>
        <pre>{JSON.stringify(groups, null, 2)}</pre>
        <h3>Users in Group {exampleGroupId}</h3>
        <pre>{JSON.stringify(groupUsers, null, 2)}</pre>

        <h2>Roles</h2>
        <pre>{JSON.stringify(roles, null, 2)}</pre>
        <h3>Users with Role {exampleRoleId}</h3>
        <pre>{JSON.stringify(roleUsers, null, 2)}</pre>

        <h2>Scopes</h2>
        <pre>{JSON.stringify(scopes, null, 2)}</pre>
        <h3>Scopes for Role {exampleRoleId}</h3>
        <pre>{JSON.stringify(roleScopes, null, 2)}</pre>

        {/* <h2>Sites</h2>
        <pre>{JSON.stringify(sites, null, 2)}</pre>
        <h3>Users in Site {exampleSiteId}</h3>
        <pre>{JSON.stringify(siteUsers, null, 2)}</pre>

        <h2>Studies</h2>
        <pre>{JSON.stringify(studies, null, 2)}</pre>
        <h3>Users in Study {exampleStudyId}</h3>
        <pre>{JSON.stringify(studyUsers, null, 2)}</pre> */}

        <h2>Users</h2>
        <h3>All Users</h3>
        <pre>{JSON.stringify(allUsers, null, 2)}</pre>

        <h3>Current User</h3>
        <pre>{JSON.stringify(currentUser, null, 2)}</pre>

        <h3>User by ID ({exampleUserId})</h3>
        <pre>{JSON.stringify(userById, null, 2)}</pre>

        <h3>User by Azure ID ({exampleAzureUserId})</h3>
        <pre>{JSON.stringify(userByAzureId, null, 2)}</pre>
      </div>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.offBlack200} />
        <Token colour={corePalette.offBlack100} />
        <Token colour={corePalette.grey200} />
        <Token colour={corePalette.grey100} />
        <Token colour={corePalette.grey50} />
        <Token colour={corePalette.grey30} />
        <Token colour={corePalette.grey10} />
        <Token colour={corePalette.white} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.blue300} />
        <Token colour={corePalette.blue200} />
        <Token colour={corePalette.blue150} />
        <Token colour={corePalette.blue100} />
        <Token colour={corePalette.blue50} />
        <Token colour={corePalette.blue30} />
        <Token colour={corePalette.blue10} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.turquoise300} />
        <Token colour={corePalette.turquoise200} />
        <Token colour={corePalette.turquoise150} />
        <Token colour={corePalette.turquoise100} />
        <Token colour={corePalette.turquoise50} />
        <Token colour={corePalette.turquoise30} />
        <Token colour={corePalette.turquoise10} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.green300} />
        <Token colour={corePalette.green200} />
        <Token colour={corePalette.green150} />
        <Token colour={corePalette.green100} />
        <Token colour={corePalette.green50} />
        <Token colour={corePalette.green30} />
        <Token colour={corePalette.green10} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.red300} />
        <Token colour={corePalette.red200} />
        <Token colour={corePalette.red150} />
        <Token colour={corePalette.red100} />
        <Token colour={corePalette.red50} />
        <Token colour={corePalette.red30} />
        <Token colour={corePalette.red10} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.magenta300} />
        <Token colour={corePalette.magenta200} />
        <Token colour={corePalette.magenta150} />
        <Token colour={corePalette.magenta100} />
        <Token colour={corePalette.magenta50} />
        <Token colour={corePalette.magenta30} />
        <Token colour={corePalette.magenta10} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.violet300} />
        <Token colour={corePalette.violet200} />
        <Token colour={corePalette.violet150} />
        <Token colour={corePalette.violet100} />
        <Token colour={corePalette.violet50} />
        <Token colour={corePalette.violet30} />
        <Token colour={corePalette.violet10} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.purple300} />
        <Token colour={corePalette.purple200} />
        <Token colour={corePalette.purple150} />
        <Token colour={corePalette.purple100} />
        <Token colour={corePalette.purple50} />
        <Token colour={corePalette.purple30} />
        <Token colour={corePalette.purple10} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.orange300} />
        <Token colour={corePalette.orange200} />
        <Token colour={corePalette.orange150} />
        <Token colour={corePalette.orange100} />
        <Token colour={corePalette.orange50} />
        <Token colour={corePalette.orange30} />
        <Token colour={corePalette.orange10} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.yellow300} />
        <Token colour={corePalette.yellow200} />
        <Token colour={corePalette.yellow150} />
        <Token colour={corePalette.yellow100} />
        <Token colour={corePalette.yellow50} />
        <Token colour={corePalette.yellow30} />
        <Token colour={corePalette.yellow10} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.warmRed300} />
        <Token colour={corePalette.warmRed200} />
        <Token colour={corePalette.warmRed150} />
        <Token colour={corePalette.warmRed100} />
        <Token colour={corePalette.warmRed50} />
        <Token colour={corePalette.warmRed30} />
        <Token colour={corePalette.warmRed10} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={corePalette.magenta300} />
        <Token colour={corePalette.magenta200} />
        <Token colour={corePalette.magenta150} />
        <Token colour={corePalette.magenta100} />
        <Token colour={corePalette.magenta50} />
        <Token colour={corePalette.magenta30} />
        <Token colour={corePalette.magenta10} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={significanceColours.green100} />
        <Token colour={significanceColours.green70} />
        <Token colour={significanceColours.green50} />
        <Token colour={significanceColours.green40} />
        <Token colour={significanceColours.green30} />
        <Token colour={significanceColours.green20} />
        <Token colour={significanceColours.green10} />
        <Token colour={significanceColours.green0} />
        <Token colour={significanceColours.neutral} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="24px"
      >
        <Token colour={significanceColours.red100} />
        <Token colour={significanceColours.red70} />
        <Token colour={significanceColours.red50} />
        <Token colour={significanceColours.red40} />
        <Token colour={significanceColours.red30} />
        <Token colour={significanceColours.red20} />
        <Token colour={significanceColours.red10} />
        <Token colour={significanceColours.red0} />
        <Token colour={significanceColours.violet50} />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipBlueText}
          backgroundColour={chipColours.chipBlueBg}
          fontWeight="bold"
          size="medium"
        />
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipBlueText}
          backgroundColour={chipColours.chipBlueBg}
          fontWeight="bold"
          size="small"
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipBlueText}
          backgroundColour={chipColours.chipBlueBg}
          fontWeight="regular"
          size="medium"
          pill
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipBlueText}
          backgroundColour={chipColours.chipBlueBg}
          fontWeight="regular"
          size="small"
          pill
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipGreenText}
          backgroundColour={chipColours.chipGreenBg}
          fontWeight="bold"
          size="medium"
        />
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipGreenText}
          backgroundColour={chipColours.chipGreenBg}
          fontWeight="bold"
          size="small"
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipGreenText}
          backgroundColour={chipColours.chipGreenBg}
          fontWeight="regular"
          size="medium"
          pill
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipGreenText}
          backgroundColour={chipColours.chipGreenBg}
          fontWeight="regular"
          size="small"
          pill
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipGreyText}
          backgroundColour={chipColours.chipGreyBg}
          fontWeight="bold"
          size="medium"
        />
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipGreyText}
          backgroundColour={chipColours.chipGreyBg}
          fontWeight="bold"
          size="small"
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipGreyText}
          backgroundColour={chipColours.chipGreyBg}
          fontWeight="regular"
          size="medium"
          pill
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipGreyText}
          backgroundColour={chipColours.chipGreyBg}
          fontWeight="regular"
          size="small"
          pill
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipDisabledText}
          backgroundColour={chipColours.chipDisabledBg}
          fontWeight="bold"
          size="medium"
        />
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipDisabledText}
          backgroundColour={chipColours.chipDisabledBg}
          fontWeight="bold"
          size="small"
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipDisabledText}
          backgroundColour={chipColours.chipDisabledBg}
          fontWeight="regular"
          size="medium"
          pill
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipDisabledText}
          backgroundColour={chipColours.chipDisabledBg}
          fontWeight="regular"
          size="small"
          pill
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipVioletText}
          backgroundColour={chipColours.chipVioletBg}
          fontWeight="bold"
          size="medium"
        />
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipVioletText}
          backgroundColour={chipColours.chipVioletBg}
          fontWeight="bold"
          size="small"
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipVioletText}
          backgroundColour={chipColours.chipVioletBg}
          fontWeight="regular"
          size="medium"
          pill
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipVioletText}
          backgroundColour={chipColours.chipVioletBg}
          fontWeight="regular"
          size="small"
          pill
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipPurpleText}
          backgroundColour={chipColours.chipPurpleBg}
          fontWeight="bold"
          size="medium"
        />
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipPurpleText}
          backgroundColour={chipColours.chipPurpleBg}
          fontWeight="bold"
          size="small"
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipPurpleText}
          backgroundColour={chipColours.chipPurpleBg}
          fontWeight="regular"
          size="medium"
          pill
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipPurpleText}
          backgroundColour={chipColours.chipPurpleBg}
          fontWeight="regular"
          size="small"
          pill
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipMagentaText}
          backgroundColour={chipColours.chipMagentaBg}
          fontWeight="bold"
          size="medium"
        />
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipMagentaText}
          backgroundColour={chipColours.chipMagentaBg}
          fontWeight="bold"
          size="small"
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipMagentaText}
          backgroundColour={chipColours.chipMagentaBg}
          fontWeight="regular"
          size="medium"
          pill
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipMagentaText}
          backgroundColour={chipColours.chipMagentaBg}
          fontWeight="regular"
          size="small"
          pill
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipRedText}
          backgroundColour={chipColours.chipRedBg}
          fontWeight="bold"
          size="medium"
        />
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipRedText}
          backgroundColour={chipColours.chipRedBg}
          fontWeight="bold"
          size="small"
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipRedText}
          backgroundColour={chipColours.chipRedBg}
          fontWeight="regular"
          size="medium"
          pill
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipRedText}
          backgroundColour={chipColours.chipRedBg}
          fontWeight="regular"
          size="small"
          pill
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipOrangeText}
          backgroundColour={chipColours.chipOrangeBg}
          fontWeight="bold"
          size="medium"
        />
        <CustomChip
          label="PLACEHOLDER TEXT"
          colour={chipColours.chipOrangeText}
          backgroundColour={chipColours.chipOrangeBg}
          fontWeight="bold"
          size="small"
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipOrangeText}
          backgroundColour={chipColours.chipOrangeBg}
          fontWeight="regular"
          size="medium"
          pill
        />
        <CustomChip
          label="Placeholder text"
          colour={chipColours.chipOrangeText}
          backgroundColour={chipColours.chipOrangeBg}
          fontWeight="regular"
          size="small"
          pill
        />
      </Box>
      <Box
        display="flex"
        flexDirection="column"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomTypography variant="h1">
          h1 regular
        </CustomTypography>
        <CustomTypography fontWeight="bold" variant="h1">
          h1 bold
        </CustomTypography>
        <CustomTypography variant="h2">
          h2 regular
        </CustomTypography>
        <CustomTypography fontWeight="bold" variant="h2">
          h2 bold
        </CustomTypography>
        <CustomTypography variant="h3">
          h3 regular
        </CustomTypography>
        <CustomTypography fontWeight="bold" variant="h3">
          h3 bold
        </CustomTypography>
        <CustomTypography variant="titleRegular">
          titleRegular regular
        </CustomTypography>
        <CustomTypography fontWeight="bold" variant="titleRegular">
          titleRegular bold
        </CustomTypography>
        <CustomTypography variant="titleSmall">
          titleSmall regular
        </CustomTypography>
        <CustomTypography fontWeight="bold" variant="titleSmall">
          titleSmall bold
        </CustomTypography>
        <CustomTypography variant="label">
          label regular
        </CustomTypography>
        <CustomTypography fontWeight="bold" variant="label">
          label bold
        </CustomTypography>
        <CustomTypography variant="bodyRegular">
          bodyRegular regular
        </CustomTypography>
        <CustomTypography fontWeight="bold" variant="bodyRegular">
          bodyRegular bold
        </CustomTypography>
        <CustomTypography variant="bodySmall">
          bodySmall regular
        </CustomTypography>
        <CustomTypography fontWeight="bold" variant="bodySmall">
          bodySmall bold
        </CustomTypography>
        <CustomTypography truncate style={{ width: '350px' }} variant="bodyRegular">
          Truncated text. Very long sentence that should
          be cut off and display a tooltip when hovered
        </CustomTypography>
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomButton
          label="Bold variant"
        />
        <CustomButton
          label="Bold variant - icons"
          startIcon={<AddRounded />}
          endIcon={<ExpandMoreRounded />}
        />
        <CustomButton
          label="Bold variant - disabled"
          disabled
        />
        <CustomButton
          label="Bold variant - loading"
          loading
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomButton
          label="Subtle variant"
          variant="subtle"
        />
        <CustomButton
          label="Subtle variant - icons"
          variant="subtle"
          startIcon={<AddRounded />}
          endIcon={<ExpandMoreRounded />}
        />
        <CustomButton
          label="Subtle variant - disabled"
          variant="subtle"
          disabled
        />
        <CustomButton
          label="Subtle variant - loading"
          variant="subtle"
          loading
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomButton
          label="Outline variant"
          variant="outline"
        />
        <CustomButton
          label="Outline variant - icons"
          variant="outline"
          startIcon={<AddRounded />}
          endIcon={<ExpandMoreRounded />}
        />
        <CustomButton
          label="Outline variant - disabled"
          variant="outline"
          disabled
        />
        <CustomButton
          label="Outline variant - loading"
          variant="outline"
          loading
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomButton
          label="Discard variant"
          variant="warning"
        />
        <CustomButton
          label="Discard variant - icons"
          variant="warning"
          startIcon={<AddRounded />}
          endIcon={<ExpandMoreRounded />}
        />
        <CustomButton
          label="Discard variant - disabled"
          variant="warning"
          disabled
        />
        <CustomButton
          label="Discard variant - loading"
          variant="warning"
          loading
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomButton
          label="Text variant"
          variant="text"
        />
        <CustomButton
          label="Text variant - icons"
          variant="text"
          startIcon={<AddRounded />}
          endIcon={<ExpandMoreRounded />}
        />
        <CustomButton
          label="Text variant - disabled"
          variant="text"
          disabled
        />
        <CustomButton
          label="Text variant - loading"
          variant="text"
          loading
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomButton
          size="small"
          label="Bold variant"
        />
        <CustomButton
          size="small"
          label="Bold variant - icons"
          startIcon={<AddRounded />}
          endIcon={<ExpandMoreRounded />}
        />
        <CustomButton
          size="small"
          label="Bold variant - disabled"
          disabled
        />
        <CustomButton
          size="small"
          label="Bold variant - loading"
          loading
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomButton
          size="small"
          label="Subtle variant"
          variant="subtle"
        />
        <CustomButton
          size="small"
          label="Subtle variant - icons"
          variant="subtle"
          startIcon={<AddRounded />}
          endIcon={<ExpandMoreRounded />}
        />
        <CustomButton
          size="small"
          label="Subtle variant - disabled"
          variant="subtle"
          disabled
        />
        <CustomButton
          size="small"
          label="Subtle variant - loading"
          variant="subtle"
          loading
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomButton
          size="small"
          label="Outline variant"
          variant="outline"
        />
        <CustomButton
          size="small"
          label="Outline variant - icons"
          variant="outline"
          startIcon={<AddRounded />}
          endIcon={<ExpandMoreRounded />}
        />
        <CustomButton
          size="small"
          label="Outline variant - disabled"
          variant="outline"
          disabled
        />
        <CustomButton
          size="small"
          label="Outline variant - loading"
          variant="outline"
          loading
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomButton
          size="small"
          label="Discard variant"
          variant="warning"
        />
        <CustomButton
          size="small"
          label="Discard variant - icons"
          variant="warning"
          startIcon={<AddRounded />}
          endIcon={<ExpandMoreRounded />}
        />
        <CustomButton
          size="small"
          label="Discard variant - disabled"
          variant="warning"
          disabled
        />
        <CustomButton
          size="small"
          label="Discard variant - loading"
          variant="warning"
          loading
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomButton
          size="small"
          label="Text variant"
          variant="text"
        />
        <CustomButton
          size="small"
          label="Text variant - icons"
          variant="text"
          startIcon={<AddRounded />}
          endIcon={<ExpandMoreRounded />}
        />
        <CustomButton
          size="small"
          label="Text variant - disabled"
          variant="text"
          disabled
        />
        <CustomButton
          size="small"
          label="Text variant - loading"
          variant="text"
          loading
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="flex-start"
        justifyContent="flex-start"
        gap="12px"
      >
        <CustomButton
          label="Click here to trigger a success message"
          onClick={(): SnackbarKey => enqueueSnackbar('Placeholder message', { variant: 'success' })}
        />
        <CustomButton
          label="Click here to trigger a warning message"
          onClick={(): SnackbarKey => enqueueSnackbar('Placeholder message', { variant: 'warning' })}
        />
        <CustomButton
          label="Click here to trigger an error message"
          onClick={(): SnackbarKey => enqueueSnackbar('Placeholder message', { variant: 'error' })}
        />
      </Box>
      <Box
        display="flex"
        flexDirection="row"
        alignItems="center"
        justifyContent="space-between"
        width="80%"
        height="200px"
      >
        <LoadingAnimation />
        <LoadingAnimation msg="Loader with a custom message" />
      </Box>
      <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
        <CustomTabs
          variant="navigation"
          tabs={[
            {
              label: 'Tab label 1',
              value: 0,
            },
            {
              label: 'Tab label 2',
              value: 1,
            },
            {
              label: 'Tab label 3',
              value: 2,
            },
          ]}
        />
      </Box>
      <CustomButton
        label="Click to open modal"
        onClick={(): void => setOpen(true)}
      />
      <ScrollableSection style={{ height: '200px', width: '200px', overflow: 'auto' }}>
        <Box
          display="flex"
          flexDirection="column"
          justifyContent="space-between"
          alignItems="center"
          width="200px"
          height="450px"
          borderRadius="8px"
          sx={{
            backgroundColor: corePalette.green30,
          }}
        >
          <CustomTypography>
            This box uses the scrollable section component to manage overflow
          </CustomTypography>
          <CustomTypography>
            More text at the end
          </CustomTypography>
        </Box>
      </ScrollableSection>
      <InfiniteScrollSection
        fetch={async (): Promise<number[]> => [...Array(50).keys()]}
        // eslint-disable-next-line react/no-unstable-nested-components
        mapping={(data): JSX.Element => (
          <p>{data}</p>
        )}
      />
      <Dialog
        open={open}
        onClose={(): void => setOpen(false)}
      >
        <DialogTitle>
          This is a test title
          <IconButton onClick={(): void => setOpen(false)}>
            <CloseRounded />
          </IconButton>
        </DialogTitle>
        <DialogContent style={{ width: '500px' }}>
          <ScrollableSection
            style={{
              width: '100%',
              height: '100%',
              maxHeight: '500px',
              overflow: 'hidden scroll',
            }}
          >
            <Box
              display="flex"
              flexDirection="column"
              justifyContent="space-between"
              alignItems="center"
              height="850px"
              borderRadius="8px"
              sx={{
                backgroundColor: corePalette.green30,
              }}
            >
              <CustomTypography>
                This box uses the scrollable section component to manage overflow
              </CustomTypography>
              <CustomTypography>
                More text at the end
              </CustomTypography>
            </Box>
          </ScrollableSection>
        </DialogContent>
        <DialogActions>
          <CustomButton variant="warning" label="Discard" style={{ marginRight: 'auto' }} />
          <CustomButton variant="subtle" label="Cancel" />
          <CustomButton label="Submit" />
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default App;
>>>>>>> origin/main
