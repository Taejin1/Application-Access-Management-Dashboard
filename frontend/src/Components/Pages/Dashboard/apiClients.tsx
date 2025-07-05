import axios from 'axios';

import { createGroupsClient }       from '../../../Utils/SDK/Clients/Groups/Groups.client';
import { createRolesClient }        from '../../../Utils/SDK/Clients/Roles/Roles.client';
import { createScopesClient }       from '../../../Utils/SDK/Clients/Scopes/Scopes.client';
import { createSitesClient }        from '../../../Utils/SDK/Clients/Sites/Sites.client';
import { createStudiesClient }      from '../../../Utils/SDK/Clients/Studies/Studies.client';
import { createUsersClient }        from '../../../Utils/SDK/Clients/Users/Users.client';
import { createApplicationsClient } from '../../../Utils/SDK/Clients/Applications/Applications.client';

export const BASE_URL = import.meta.env.VITE_BASE_URL || 'http://localhost:3001/';
const axiosInstance   = axios.create({ baseURL: BASE_URL });

export const groupsClient       = createGroupsClient(axiosInstance);
export const rolesClient        = createRolesClient(axiosInstance);
export const scopesClient       = createScopesClient(axiosInstance);
export const sitesClient        = createSitesClient(axiosInstance);
export const studiesClient      = createStudiesClient(axiosInstance);
export const usersClient        = createUsersClient(axiosInstance);
export const applicationsClient = createApplicationsClient(axiosInstance);