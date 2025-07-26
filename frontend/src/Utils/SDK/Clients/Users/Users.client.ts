import { AxiosInstance } from 'axios';
import { IFetchUsersFilter, IUserWithMetadata } from '../../../../Types/User/User.types';

export interface IUsersClient {
  getCurrentUser(): Promise<IUserWithMetadata>;
  getAllUsers(params?: IFetchUsersFilter): Promise<IUserWithMetadata[]>;
  getAllUsersInfo(params?: IFetchUsersFilter): Promise<any[]>;
  getUserById(userId: string): Promise<IUserWithMetadata>;
  getUserByAzureId(azureId: string): Promise<IUserWithMetadata>;
  getUserAppRoleScopes(userId: string): Promise<any[]>;
  getRolesStudiesSamples(userId: string): Promise<any[]>;
  getUserDetails(
    userId: string,
  ): Promise<{ id: string; name: string; email: string; is_active: boolean; avatar: string }>;
  updateUserSampleAccess(
    userId: string,
    studyId: string,
    samples: { biosample_id: string; is_readonly: boolean }[],
  ): Promise<any>;
  updateUserStatus(userId: string): Promise<any>;
  updateUserStatus(userId: string): Promise<any>;
  updateUserGroups(userId: string, groups: string[]): Promise<any>;
  updateUserScopes(userId: string, scopeName: string, access: boolean): Promise<any>;
  getUserScopeAccess(userId: string): Promise<any>;
}

export function createUsersClient(instance: AxiosInstance): IUsersClient {
  async function getAllUsers(params?: IFetchUsersFilter): Promise<IUserWithMetadata[]> {
    const resp = await instance.get('/auth/users', {
      params,
    });
    return resp.data;
  }

  async function getCurrentUser(): Promise<IUserWithMetadata> {
    const resp = await instance.get('/auth/users/me');
    return resp.data;
  }
  async function getAllUsersInfo(params?: IFetchUsersFilter): Promise<any[]> {
    const resp = await instance.get('/auth/users/allUsersInfo', {
      params,
    });
    return resp.data;
  }

  async function getUserById(userId: string): Promise<IUserWithMetadata> {
    const resp = await instance.get(`/auth/users/${userId}`);
    return resp.data;
  }

  async function getUserByAzureId(azureId: string): Promise<IUserWithMetadata> {
    const resp = await instance.get(`/auth/users/azure/${azureId}`);

    return resp.data;
  }

  async function getUserAppRoleScopes(userId: string): Promise<any[]> {
    const resp = await instance.get(`/auth/users/${userId}/app-role-scopes`);
    return resp.data;
  }

  async function getRolesStudiesSamples(userId: string): Promise<any[]> {
    const resp = await instance.get(`/auth/users/${userId}/roles-studies-samples`);
    return resp.data;
  }

  async function getUserDetails(
    userId: string,
  ): Promise<{ id: string; name: string; email: string; is_active: boolean; avatar: string }> {
    const resp = await instance.get(`/auth/users/${userId}/details`);
    return resp.data;
  }

  async function updateUserSampleAccess(
    userId: string,
    studyId: string,
    samples: { biosample_id: string; is_readonly: boolean }[],
  ): Promise<any> {
    const resp = await instance.put(`/auth/users/${userId}/sample-access`, {
      study_id: studyId,
      samples,
    });
    return resp.data;
  }

  async function updateUserStatus(userId: string): Promise<any> {
    const resp = await instance.put(`/auth/users/${userId}/status`);
    return resp.data;
  }

  async function updateUserGroups(userId: string, groups: string[]): Promise<any> {
    const resp = await instance.put(`/auth/users/${userId}/groups`, { groups });
    return resp.data;
  }

  async function updateUserScopes(
    userId: string,
    scopeName: string,
    access: boolean,
  ): Promise<any> {
    const resp = await instance.put(`/auth/users/${userId}/scopes/${scopeName}`, { access });
    return resp.data;
  }
  async function getUserScopeAccess(userId: string): Promise<any> {
    const resp = await instance.get(`/auth/users/${userId}/scope-access`);
    return resp.data;
  }

  return {
    getAllUsers,
    getCurrentUser,
    getAllUsersInfo,
    getUserById,
    getUserByAzureId,
    getUserDetails,
    getUserAppRoleScopes,
    getRolesStudiesSamples,
    updateUserSampleAccess,
    updateUserStatus,
    updateUserGroups,
    updateUserScopes,
    getUserScopeAccess,
  };
}
