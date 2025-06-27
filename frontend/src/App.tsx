import { Routes, Route } from 'react-router-dom';
import LoginPage from './Components/Pages/Login/LoginPage';
import DashboardPage from './Components/Pages/Dashboard/DashboardPage';
import UserProfilePage from './Components/Pages/UserProfile/UserProfilePage';

import { useState, useEffect } from 'react';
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
import { createApplicationsClient } from './Utils/SDK/Clients/Applications/Applications.client';

const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3001/';

const axiosInstance = axios.create({ baseURL: BASE_URL });

const groupsClient = createGroupsClient(axiosInstance);
const rolesClient = createRolesClient(axiosInstance);
const scopesClient = createScopesClient(axiosInstance);
// const sitesClient = createSitesClient(axiosInstance);
// const studiesClient = createStudiesClient(axiosInstance);
const usersClient = createUsersClient(axiosInstance);
const applicationsClient = createApplicationsClient(axiosInstance);

const exampleUserId = '0159803e-ce66-46aa-ac6a-a5a543f7feef';
// const exampleAzureUserId = 'e89a84a8-579d-4940-a6ad-fa3df2b1c491';
// const exampleGroupId = 'df6b0414-cf9d-4b23-bf8a-ebaaccbcdb9c'; // Admin Group
// const exampleRoleId = 'df6b0414-cf9d-4b23-bf8a-ebaaccbcdb9c'; // ZeroDash Admin
// const exampleSiteId = ''; // none in dunmp file
// const exampleStudyId = ''; // none in dump file

export default function App(): JSX.Element {
  return (
    <Routes>
      <Route path="/" element={<LoginPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/dashboard/users/:id" element={<UserProfilePage />} />
    </Routes>
  );
}

  // // States to hold responses
  // const [groups, setGroups] = useState<ICommonResp<Group>[]>([]);
  // const [groupUsers, setGroupUsers] = useState<IUser[]>([]);

  // const [roles, setRoles] = useState<ICommonResp<Role>[]>([]);
  // const [roleUsers, setRoleUsers] = useState<IUser[]>([]);

  // const [scopes, setScopes] = useState<ICommonResp<Scope>[]>([]);
  // const [roleScopes, setRoleScopes] = useState<ICommonResp<Scope>[]>([]);

  // const [sites, setSites] = useState<ICommonResp<string>[]>([]);
  // const [siteUsers, setSiteUsers] = useState<IUser[]>([]);

  // const [studies, setStudies] = useState<ICommonResp<string>[]>([]);
  // const [studyUsers, setStudyUsers] = useState<IUser[]>([]);

  // const [allUsers, setAllUsers] = useState<IUserWithMetadata[]>([]);
  // const [currentUser, setCurrentUser] = useState<IUserWithMetadata | null>(null);
  // const [userById, setUserById] = useState<IUserWithMetadata | null>(null);
  // const [userByAzureId, setUserByAzureId] = useState<IUserWithMetadata | null>(null);

  useEffect(() => {
    async function fetchAll() {
      try {
        console.log('🔍 Testing new API routes...');

        // 1. Retrieve all applications
      const allApplications = await applicationsClient.getAllApplications();
      console.log('✅ Applications:', allApplications);

      // 2. Retrieve all groups by user ID
      const groupsByUserId = await groupsClient.getGroupsByUserId(exampleUserId);
      console.log('✅ Groups by User ID:', groupsByUserId);

      // 3. Retrieve applications with roles and scopes for a user
      const userWithRolesAndScopes = await usersClient.getUserAppRoleScopes(exampleUserId);
      console.log('✅ Applications with Roles and Scopes:', userWithRolesAndScopes);

        // Groups
        // const groupsResp = await groupsClient.getAllGroups();
        // setGroups(groupsResp);
        // const groupUsersResp = await groupsClient.getUsersByGroupId(exampleGroupId);
        // setGroupUsers(groupUsersResp);

        // // Roles
        // const rolesResp = await rolesClient.getAllRoles();
        // setRoles(rolesResp);
        // const roleUsersResp = await rolesClient.getUsersByRoleId(exampleRoleId);
        // setRoleUsers(roleUsersResp);

        // // Scopes
        // const scopesResp = await scopesClient.getAllScopes();
        // setScopes(scopesResp);
        // const roleScopesResp = await scopesClient.getScopesByRoleId(exampleRoleId);
        // setRoleScopes(roleScopesResp);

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
        // const allUsersResp = await usersClient.getAllUsers();
        // setAllUsers(allUsersResp);

        // const currentUserResp = await usersClient.getCurrentUser();
        // setCurrentUser(currentUserResp);

        // const userByIdResp = await usersClient.getUserById(exampleUserId);
        // setUserById(userByIdResp);

        // const userByAzureIdResp = await usersClient.getUserByAzureId(exampleAzureUserId);
        // setUserByAzureId(userByAzureIdResp);

      } catch (error) {
        console.error('API call failed:', error);
      }
    }

    fetchAll();
  }, []);

  // return (
  //   <div style={{ padding: 20 }}>
  //     <h2>Groups</h2>
  //     <pre>{JSON.stringify(groups, null, 2)}</pre>
  //     <h3>Users in Group {exampleGroupId}</h3>
  //     <pre>{JSON.stringify(groupUsers, null, 2)}</pre>

  //     <h2>Roles</h2>
  //     <pre>{JSON.stringify(roles, null, 2)}</pre>
  //     <h3>Users with Role {exampleRoleId}</h3>
  //     <pre>{JSON.stringify(roleUsers, null, 2)}</pre>

  //     <h2>Scopes</h2>
  //     <pre>{JSON.stringify(scopes, null, 2)}</pre>
  //     <h3>Scopes for Role {exampleRoleId}</h3>
  //     <pre>{JSON.stringify(roleScopes, null, 2)}</pre>

  //     {/* <h2>Sites</h2>
  //     <pre>{JSON.stringify(sites, null, 2)}</pre>
  //     <h3>Users in Site {exampleSiteId}</h3>
  //     <pre>{JSON.stringify(siteUsers, null, 2)}</pre>

  //     <h2>Studies</h2>
  //     <pre>{JSON.stringify(studies, null, 2)}</pre>
  //     <h3>Users in Study {exampleStudyId}</h3>
  //     <pre>{JSON.stringify(studyUsers, null, 2)}</pre> */}

  //     <h2>Users</h2>
  //     <h3>All Users</h3>
  //     <pre>{JSON.stringify(allUsers, null, 2)}</pre>

  //     <h3>Current User</h3>
  //     <pre>{JSON.stringify(currentUser, null, 2)}</pre>

  //     <h3>User by ID ({exampleUserId})</h3>
  //     <pre>{JSON.stringify(userById, null, 2)}</pre>

  //     <h3>User by Azure ID ({exampleAzureUserId})</h3>
  //     <pre>{JSON.stringify(userByAzureId, null, 2)}</pre>
  //   </div>
  // );
