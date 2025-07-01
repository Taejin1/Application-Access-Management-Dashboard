import { Box, styled } from '@mui/material';
import { corePalette } from '../../../Themes/colours';
import CustomTypography from '../../Common/Typography';
import CustomChip from '../../Common/Chip';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useState , useEffect } from 'react';

import ProfileContentWrapper from "./ProfileContentWrapper";
import UserGroupsSection from "./UserGroupsSection/UserGroupsSection";
import LogoMini from '../../../Icons/logo_mini.svg';
import GeneIcon from '../../../Icons/Gene.svg';
import ApplicationsScopesDropdown from './ApplicationsScopesDropdown';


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

export interface AppAccess {
  icon: string;
  name: string;
  roles: string[];
}

export interface ApplicationsAccessListProps {
  apps: AppAccess[];
}

const ListWrapper = styled(Box)({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
  alignSelf: 'stretch',
});

const IconWrapper = styled(Box)({
  display: 'flex',
  width: '32px',
  height: '32px',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '8px',
});

const Row = styled(Box)({
  display: 'flex',
  alignItems: 'center',
  padding: '16px',
  gap: '16px',
  width: '1856px',
  border: `1px solid ${corePalette.grey30}`,
  borderRadius: '16px',
  background: corePalette.white,
  cursor: 'pointer',
});

const NameText = styled(CustomTypography)({
  color: '#022034',
  fontFamily: 'Roboto',
  fontSize: '20px',
  fontStyle: 'normal',
  fontWeight: 500,
  lineHeight: '150%',
  letterSpacing: '0.2px',
});

const ChipsRow = styled(Box)({
  display: 'flex',
  gap: '8px',
});

const DropdownWrapper = styled(Box)({
  display: 'flex',
  width: '32px',
  height: '32px',
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: '48px',
  marginLeft: 'auto'
});

const userGroups = ['ADMIN', 'CURATOR', 'MTB CHAIR'];

export default function ApplicationsAccessList({ apps }) {
  //currently only zero dash expands
  const [isZeroDashExpanded, setIsZeroDashExpanded] = useState(false);


//     // API request test useEffect
// useEffect(() => {
//   async function fetchAll() {
//     try {
//       console.log('🔍 Testing new API routes...');

//       // 1. Retrieve all applications
//     const allApplications = await applicationsClient.getAllApplications();
//     console.log('✅ Applications:', allApplications);

//     // 2. Retrieve all groups by user ID
//     const groupsByUserId = await groupsClient.getGroupsByUserId(exampleUserId);
//     console.log('✅ Groups by User ID:', groupsByUserId);

//     // 3. Retrieve applications with roles and scopes for a user
//     const userWithRolesAndScopes = await usersClient.getUserAppRoleScopes(exampleUserId);
//     console.log('✅ Applications with Roles and Scopes:', userWithRolesAndScopes);

//     // 4. Retrieve individual user details by ID to display in the user profile page
//     const details = await usersClient.getUserDetails(exampleUserId);
//     console.log('✅ get user details:', details);

//       // Groups
//       // const groupsResp = await groupsClient.getAllGroups();
//       // setGroups(groupsResp);
//       // const groupUsersResp = await groupsClient.getUsersByGroupId(exampleGroupId);
//       // setGroupUsers(groupUsersResp);

//       // // Roles
//       // const rolesResp = await rolesClient.getAllRoles();
//       // setRoles(rolesResp);
//       // const roleUsersResp = await rolesClient.getUsersByRoleId(exampleRoleId);
//       // setRoleUsers(roleUsersResp);

//       // // Scopes
//       // const scopesResp = await scopesClient.getAllScopes();
//       // setScopes(scopesResp);
//       // const roleScopesResp = await scopesClient.getScopesByRoleId(exampleRoleId);
//       // setRoleScopes(roleScopesResp);

//       // Sites
//       // const sitesResp = await sitesClient.getAllSites();
//       // setSites(sitesResp);
//       // const siteUsersResp = await sitesClient.getUsersBySiteId(exampleSiteId);
//       // setSiteUsers(siteUsersResp);

//       // Studies
//       // const studiesResp = await studiesClient.getAllStudies();
//       // setStudies(studiesResp);
//       // const studyUsersResp = await studiesClient.getUsersByStudyId(exampleStudyId);
//       // setStudyUsers(studyUsersResp);

//       // Users
//       // const allUsersResp = await usersClient.getAllUsers();
//       // setAllUsers(allUsersResp);

//       // const currentUserResp = await usersClient.getCurrentUser();
//       // setCurrentUser(currentUserResp);

//       // const userByIdResp = await usersClient.getUserById(exampleUserId);
//       // setUserById(userByIdResp);

//       // const userByAzureIdResp = await usersClient.getUserByAzureId(exampleAzureUserId);
//       // setUserByAzureId(userByAzureIdResp);

//     } catch (error) {
//       console.error('API call failed:', error);
//     }
//   }

//   fetchAll();
// }, []);


  return (
    <ProfileContentWrapper>
      <UserGroupsSection
        groups={userGroups}
        onEdit={() => console.log('Edit groups clicked')}
      />

    <ListWrapper>
      {apps.map(({ icon, name, roles }, idx) => {
        if (name === 'ZERO Dash') {
          return (
            <ApplicationsScopesDropdown
              key={name}
              icon={icon}
              name={name}
              roles={roles}
              idx={idx}
            />
          );
        }

      return (
        <Row key={name}>
          <IconWrapper
            sx={idx === 0 ? { backgroundColor: corePalette.offBlack100 } : undefined}
          >
            <Box
              component="img"
              src={icon}
              alt={`${name} logo`}
              sx={{ width: idx === 1 ? 32 : 20, height: idx === 1 ? 32 : 20 }}
            />
          </IconWrapper>

          <NameText>{name}</NameText>

          <ChipsRow>
            {roles.map((role) => (
              <CustomChip
                key={role}
                label={role}
                colour={corePalette.grey200}
                backgroundColour={corePalette.grey30}
                fontWeight="bold"
                size="small"
              />
            ))}
          </ChipsRow>

          <DropdownWrapper>
              <ChevronDown size={20} strokeWidth={2} />
          </DropdownWrapper>
        </Row>
      );
    })}

    </ListWrapper>

    </ProfileContentWrapper>
  );
}