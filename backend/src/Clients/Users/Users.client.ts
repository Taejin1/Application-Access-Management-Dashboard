import { Knex } from 'knex';
import { Injectable, Inject } from '@nestjs/common';
import { USER_KNEX_CONNECTION } from 'src/Modules/Knex/constants';
import { IUser } from 'src/Models/User/User.model';
import { randomUUID } from 'crypto';

@Injectable()
export class UsersClient {
  constructor(@Inject(USER_KNEX_CONNECTION) private readonly knex: Knex) {}

  // get a user record from the database by azure id
  public async getUserByAzureId(azureId: string): Promise<IUser | null> {
    return this.knex('zcc_user')
      .select({
        id: 'id',
        azureId: 'azure_id',
        givenName: 'given_name',
        familyName: 'family_name',
        email: 'email',
        avatar: 'avatar_source',
      })
      .where('azure_id', azureId)
      .first();
  }

  // get all user records from the database
  async getAllUsers(): Promise<any> {
    return this.knex('zcc_user').select('*');
  }

  // get detailed user info including groups, applications, and studies
  async getAllUsersInfo(): Promise<any[]> {
    const results = await this.knex('zcc_user as u')
      .select({
        id: 'u.id',
        fullName: this.knex.raw("CONCAT(u.given_name, ' ', u.family_name)"),
        email: 'u.email',
        status: this.knex.raw("CASE WHEN u.is_active = 1 THEN 'Active' ELSE 'Inactive' END"),
        groups: this.knex.raw("GROUP_CONCAT(DISTINCT g.name SEPARATOR ',')"),
        applications: this.knex.raw("GROUP_CONCAT(DISTINCT a.name SEPARATOR ',')"),
        studies: this.knex.raw("GROUP_CONCAT(DISTINCT study.name SEPARATOR ',')"),
        avatar: 'u.avatar_source',
      })
      // join user to groups, roles, applications, studies
      .leftJoin('zcc_user_group_xref as ug', 'u.id', 'ug.user_id')
      .leftJoin('zcc_group as g', 'ug.group_id', 'g.id')
      .leftJoin('zcc_user_role_xref as ur', 'u.id', 'ur.user_id')
      .leftJoin('zcc_role as r', 'ur.role_id', 'r.id')
      .leftJoin('zcc_application as a', 'r.application_id', 'a.id')
      .leftJoin('zcc_user_access_control as uac', 'ur.user_id', 'uac.user_id')
      .leftJoin('zcc_study as study', 'uac.study_id', 'study.id')
      .groupBy('u.id', 'u.given_name', 'u.family_name', 'u.email', 'u.is_active')
      .orderBy('u.family_name', 'u.given_name', 'asc');

    // convert comma-separated strings to arrays
    return results.map((user) => ({
      ...user,
      groups: user.groups ? user.groups.split(',') : [],
      applications: user.applications ? user.applications.split(',') : [],
      studies: user.studies ? user.studies.split(',') : [],
    }));
  }

  // get a user record by internal user id
  async getUserById(userId: string): Promise<any> {
    return this.knex('zcc_user').where('id', userId).first();
  }

  // get basic user details by user id
  async getUserDetails(userId: string): Promise<any> {
    return this.knex('zcc_user')
      .select({
        id: 'id',
        name: this.knex.raw("CONCAT(given_name, ' ', family_name)"),
        email: 'email',
        is_active: 'is_active',
        avatar: 'avatar_source',
      })
      .where('id', userId)
      .first();
  }

  // get all applications, roles, and scopes for a user
  async getUserAppRoleScopes(userId: string): Promise<any[]> {
    const rows = await this.knex
      .select(
        'app.id as appId',
        'app.name as appName',
        'role.id as roleId',
        'role.name as roleName',
        'scope.id as scopeId',
        'scope.name as scopeName',
      )
      .from('zcc_user_role_xref as urx')
      .join('zcc_role as role', 'urx.role_id', 'role.id')
      .join('zcc_application as app', 'role.application_id', 'app.id')
      .leftJoin('zcc_role_scope_xref as rsx', 'role.id', 'rsx.role_id')
      .leftJoin('zcc_scope as scope', 'rsx.scope_id', 'scope.id')
      .where('urx.user_id', userId);

    const map = new Map();

    // group roles and scopes under each application
    for (const row of rows) {
      if (!map.has(row.appId)) {
        map.set(row.appId, {
          appId: row.appId,
          appName: row.appName,
          roles: [],
        });
      }

      const app = map.get(row.appId);
      let role = app.roles.find((r) => r.roleId === row.roleId);
      if (!role) {
        role = { roleId: row.roleId, roleName: row.roleName, scopes: [] };
        app.roles.push(role);
      }

      // add scope if not already present
      if (row.scopeId && !role.scopes.find((s) => s.scopeId === row.scopeId)) {
        role.scopes.push({ scopeId: row.scopeId, scopeName: row.scopeName });
      }
    }
    return Array.from(map.values());
  }

  // get user roles, studies, and sample access status
  async getRolesStudiesSamples(userId: string): Promise<any[]> {
    // get user roles
    const roles = await this.knex
      .select('urx.role_id as roleId', 'role.name as roleName')
      .from('zcc_user_role_xref as urx')
      .join('zcc_role as role', 'urx.role_id', 'role.id')
      .where('urx.user_id', userId);

    // get all studies
    const studies = await this.knex.select('id', 'name').from('zcc_study');

    // get all biosamples
    const allSamples = await this.knex
      .select('study_id', 'biosample_id', 'patient_id')
      .from('zcc_user_access_control')
      .whereNotNull('biosample_id')
      .whereNotNull('patient_id');

    // get samples the user has access to
    const userSamples = await this.knex
      .select('study_id', 'biosample_id', 'patient_id')
      .from('zcc_user_access_control')
      .where({
        user_id: userId,
        is_readonly: 0,
      })
      .whereNotNull('biosample_id')
      .whereNotNull('patient_id');

    const userSampleSet = new Set(userSamples.map((s) => s.biosample_id));

    // Group all samples by study
    const studySampleMap = new Map<
      string,
      { id: string; patient_id: string; selected: boolean }[]
    >();
    for (const s of allSamples) {
      if (!studySampleMap.has(s.study_id)) {
        studySampleMap.set(s.study_id, []);
      }
      const sampleArray = studySampleMap.get(s.study_id)!;
      if (!sampleArray.find((sample) => sample.id === s.biosample_id)) {
        sampleArray.push({
          id: s.biosample_id,
          patient_id: s.patient_id,
          selected: userSampleSet.has(s.biosample_id),
        });
      }
    }

    // compile study data with access flags
    const studyData = studies.map((study) => {
      const studyId = study.id;
      const sampleList = studySampleMap.get(studyId) || [];
      const userStudySamples = userSamples.filter((s) => s.study_id === studyId);
      const is_readonly =
        userStudySamples.length === 0
          ? null
          : userStudySamples.every((s) => s.is_readonly === 1)
            ? 1
            : 0;

      return {
        studyId: study.id,
        studyName: study.name,
        is_readonly,
        sampleLists: [{ samples: sampleList }],
      };
    });

    // attach studies to each role
    return roles.map((role) => ({
      roleId: role.roleId,
      roleName: role.roleName,
      studies: studyData,
    }));
  }

  // toggle a user's active/inactive status
  async updateUserStatus(userId: string): Promise<any> {
    return this.knex('zcc_user')
      .where('id', userId)
      .update({
        is_active: this.knex.raw('CASE WHEN is_active = 1 THEN 0 ELSE 1 END'),
      });
  }

  // update a user's group memberships and adjust related roles/scopes
  async updateUserGroups(userId: string, groups: string[]): Promise<any> {
    try {
      // get existing group ids for user
      const oldGroupsResult = await this.knex('zcc_user_group_xref')
        .where('user_id', userId)
        .select('group_id');
      const oldGroupIds = oldGroupsResult.map((row) => row.group_id);

      // get group ids from names
      const groupIds = await Promise.all(
        groups.map(async (groupName) => {
          const group = await this.knex('zcc_group').where('name', groupName).first();
          if (!group) {
            console.error(`Group not found in DB: ${groupName}`);
          }
          return group?.id;
        }),
      );

      // fetch roles and scopes tied to old groups
      const oldGroupRoles = [];
      const oldGroupScopes = [];

      for (const oldGroupId of oldGroupIds) {
        const roles = await this.knex('zcc_group_role_xref')
          .where('group_id', oldGroupId)
          .select('role_id');

        for (const role of roles) {
          oldGroupRoles.push(role.role_id);
          const roleScopes = await this.knex('zcc_role_scope_xref')
            .where('role_id', role.role_id)
            .select('scope_id');
          oldGroupScopes.push(...roleScopes);
        }
      }

      const uniqueOldGroupRoles = [...new Set(oldGroupRoles)];
      const uniqueOldGroupScopes = [...new Set(oldGroupScopes.map((scope) => scope.scope_id))];

      // remove all old groups
      await this.knex('zcc_user_group_xref').where('user_id', userId).delete();

      // add new groups
      if (groupIds.length > 0) {
        const newGroups = groupIds.map((groupId) => ({
          user_id: userId,
          group_id: groupId,
        }));
        await this.knex('zcc_user_group_xref').insert(newGroups);
      }

      // fetch roles and scopes tied to new groups
      const newRoles = [];
      const newScopes = [];

      for (const groupId of groupIds) {
        const roles = await this.knex('zcc_group_role_xref')
          .where('group_id', groupId)
          .select('role_id');

        for (const role of roles) {
          newRoles.push(role.role_id);
          const roleScopes = await this.knex('zcc_role_scope_xref')
            .where('role_id', role.role_id)
            .select('scope_id');
          newScopes.push(...roleScopes);
        }
      }

      const uniqueNewRoles = [...new Set(newRoles)];
      const uniqueNewScopes = [...new Set(newScopes.map((scope) => scope.scope_id))];

      // add missing roles
      for (const roleId of uniqueNewRoles) {
        await this.knex('zcc_user_role_xref')
          .insert({
            user_id: userId,
            role_id: roleId,
          })
          .onConflict(['user_id', 'role_id'])
          .ignore();
      }

      // add missing scopes
      for (const scopeId of uniqueNewScopes) {
        await this.knex('zcc_user_scope_xref')
          .insert({
            user_id: userId,
            scope_id: scopeId,
          })
          .onConflict(['user_id', 'scope_id'])
          .ignore();
      }

      // remove roles no longer needed
      for (const oldRoleId of uniqueOldGroupRoles) {
        if (!uniqueNewRoles.includes(oldRoleId)) {
          await this.knex('zcc_user_role_xref')
            .where({
              user_id: userId,
              role_id: oldRoleId,
            })
            .delete();
        }
      }

      // remove scopes no longer needed
      for (const oldScopeId of uniqueOldGroupScopes) {
        if (!uniqueNewScopes.includes(oldScopeId)) {
          await this.knex('zcc_user_scope_xref')
            .where({
              user_id: userId,
              scope_id: oldScopeId,
            })
            .delete();
        }
      }

      return { userId, groups, groupIds };
    } catch (error) {
      console.error('Error updating user groups:', error);
      throw error;
    }
  }

  // update a user's access to a scope
  async updateUserScopes(userId: string, scopeName: string, access: boolean): Promise<any> {
    const scope = await this.knex('zcc_scope').where('name', scopeName).first();
    if (!scope) throw new Error('Scope not found');
    if (access) {
      await this.knex('zcc_user_scope_xref')
        .insert({
          user_id: userId,
          scope_id: scope.id,
        })
        .onConflict(['user_id', 'scope_id'])
        .ignore();
    } else {
      await this.knex('zcc_user_scope_xref')
        .where({ user_id: userId, scope_id: scope.id })
        .delete();
    }
  }

  // update a user's biosample access for a study
  async updateUserSampleAccess(
    userId: string,
    studyId: string,
    samples: { biosample_id: string; is_readonly: boolean }[],
  ): Promise<void> {
    const trx = await this.knex.transaction();

    try {
      for (const { biosample_id, is_readonly } of samples) {
        // First, get the patient_id from the existing access control data
        const existingAccessRow = await trx('zcc_user_access_control')
          .where({ study_id: studyId, biosample_id })
          .whereNotNull('patient_id')
          .first();

        const patient_id = existingAccessRow?.patient_id;

        const existingRow = await trx('zcc_user_access_control')
          .where({ user_id: userId, study_id: studyId, biosample_id })
          .first();

        if (existingRow) {
          // update existing row
          await trx('zcc_user_access_control')
            .where({ user_id: userId, study_id: studyId, biosample_id })
            .update({ is_readonly: is_readonly ? 1 : 0 });
        } else {
          // insert new row with patient_id
          await trx('zcc_user_access_control').insert({
            id: randomUUID(),
            user_id: userId,
            study_id: studyId,
            biosample_id,
            patient_id,
            is_readonly: is_readonly ? 1 : 0,
          });
        }
      }

      await trx.commit();
    } catch (error) {
      await trx.rollback();
      console.error('Error updating user sample access:', error);
      throw error;
    }
  }

  // get all scope access for a user
  async getUserScopeAccess(userId: string): Promise<any> {
    return this.knex('zcc_user_scope_xref')
      .select({
        scope_id: 'scope_id',
        scope_name: 'name',
      })
      .leftJoin('zcc_scope as scope', 'zcc_user_scope_xref.scope_id', 'scope.id')
      .where('zcc_user_scope_xref.user_id', userId);
  }
}
