import knexFactory, { Knex } from 'knex';
import { UsersClient } from '../Clients/Users/Users.client';
import { randomUUID } from 'crypto';
import * as path from 'path';
import * as dotenv from 'dotenv';

const RUN_TAG = `TEST_${randomUUID().slice(0, 8)}`;
const bio = (label: string) => `${RUN_TAG}_${label}`;

dotenv.config({
  path: path.resolve(__dirname, '../../.env'),
});

function makeKnexFromEnv(): Knex {
  const {
    DB_HOST = '127.0.0.1',
    DB_PORT = '3306',
    DB_USER,
    DB_USERNAME,
    DB_PASSWORD,
    DB_DATABASE,
    DB_NAME,
  } = process.env;

  return knexFactory({
    client: 'mysql2',
    connection: {
      host: DB_HOST,
      port: Number(DB_PORT),
      user: DB_USER ?? DB_USERNAME,
      password: DB_PASSWORD,
      database: DB_DATABASE ?? DB_NAME,
      ssl: false,
    },
    pool: { min: 0, max: 10 },
  });
}

describe('UsersClient Database Unit Testing', () => {
  let knex: Knex;
  let client: UsersClient;

  beforeAll(() => {
    knex = makeKnexFromEnv();
    client = new UsersClient(knex);
  });

  afterAll(async () => {
    if (knex) {
      await knex.destroy();
    }
  });

  // cause if not, the jest throws a exiting error
  beforeEach(async () => {
    // wrap each test in a db transaction
    await knex.raw('START TRANSACTION');
  });

  afterEach(async () => {
    // rollback any writes from the test
    await knex.raw('ROLLBACK');

    await knex('zcc_user_access_control').where('biosample_id', 'like', `${RUN_TAG}_%`).delete();
  });

  // basic cases
  it('getUserByAzureId returns undefined for unknown azure id', async () => {
    const user = await client.getUserByAzureId('does-not-exist');
    expect(user).toBeUndefined();
  });

  it('can insert + read a user by id/azure id within the transaction', async () => {
    // note: randomUUID generates a random number for the id
    const userId = randomUUID();
    const azureId = randomUUID();
    await knex('zcc_user').insert({
      id: userId,
      azure_id: azureId,
      given_name: 'Jane',
      family_name: 'Doe',
      email: `jane.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    const byAzure = await client.getUserByAzureId(azureId);
    expect(byAzure).toBeTruthy();
    expect(byAzure?.azureId).toBe(azureId);
    expect(byAzure?.givenName).toBe('Jane');
    expect(byAzure?.familyName).toBe('Doe');

    const byId = await client.getUserById(userId);
    expect(byId).toBeTruthy();
    expect(byId.id).toBe(userId);

    const summary = await client.getUserDetails(userId);
    expect(summary).toEqual(
      expect.objectContaining({
        id: userId,
        name: 'Jane Doe',
        email: `jane.${userId}@example.com`,
        is_active: 1,
      }),
    );
  });

  it('getAllUsers returns an array (may be empty)', async () => {
    const list = await client.getAllUsers();
    expect(Array.isArray(list)).toBe(true);
  });

  it('getUserById returns undefined for unknown id', async () => {
    const result = await client.getUserById(randomUUID());
    expect(result).toBeUndefined();
  });

  it('getUserDetails returns undefined for unknown id', async () => {
    const result = await client.getUserDetails(randomUUID());
    expect(result).toBeUndefined();
  });

  // varations
  it('updateUserStatus toggles is_active', async () => {
    const userId = randomUUID();
    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'Active',
      family_name: 'User',
      email: `active.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    const before = await client.getUserDetails(userId);
    expect(before?.is_active).toBe(1);

    await client.updateUserStatus(userId);
    const after1 = await client.getUserDetails(userId);
    expect(after1?.is_active).toBe(0);

    await client.updateUserStatus(userId);
    const after2 = await client.getUserDetails(userId);
    expect(after2?.is_active).toBe(1);
  });

  it('updateUserStatus on unknown user updates 0 rows silently', async () => {
    await expect(client.updateUserStatus(randomUUID())).resolves.toBeDefined();
  });

  it('updateUserScopes adds then removes a scope by name', async () => {
    const scopeName = 'report.read';

    // ensure scope exists
    let scope = await knex('zcc_scope').where({ name: scopeName }).first();
    if (!scope) {
      await knex('zcc_scope').insert({ id: randomUUID(), name: scopeName });
      scope = await knex('zcc_scope').where({ name: scopeName }).first();
    }

    // make a user
    const userId = randomUUID();
    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'Scope',
      family_name: 'Tester',
      email: `scope.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    // add once
    await client.updateUserScopes(userId, scopeName, true);
    const row = await knex('zcc_user_scope_xref')
      .where({ user_id: userId, scope_id: scope.id })
      .first();
    expect(row).toBeTruthy();

    // add again
    await client.updateUserScopes(userId, scopeName, true);
    const rows = await knex('zcc_user_scope_xref').where({
      user_id: userId,
      scope_id: scope.id,
    });
    expect(rows).toHaveLength(1);

    // remove
    await client.updateUserScopes(userId, scopeName, false);
    const gone = await knex('zcc_user_scope_xref')
      .where({ user_id: userId, scope_id: scope.id })
      .first();
    expect(gone).toBeFalsy();
  });

  it('updateUserScopes throws when scope does not exist', async () => {
    const userId = randomUUID();
    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'NoScope',
      family_name: 'User',
      email: `noscope.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    await expect(
      client.updateUserScopes(userId, 'definitely.not.real.scope', true),
    ).rejects.toThrow('Scope not found');
  });

  it('updateUserSampleAccess inserts and updates rows correctly', async () => {
    // ensure a study exists
    let study = await knex('zcc_study').first();
    if (!study) {
      const studyId = randomUUID();
      await knex('zcc_study').insert({ id: studyId, name: 'Study A' });
      study = await knex('zcc_study').where({ id: studyId }).first();
    }

    // make a user
    const userId = randomUUID();
    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'Sample',
      family_name: 'Tester',
      email: `sample.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    const sampleA = bio(`BSA-${randomUUID()}`);
    const sampleB = bio(`BSB-${randomUUID()}`);

    // insert + readonly mix
    await client.updateUserSampleAccess(userId, study.id, [
      { biosample_id: sampleA, is_readonly: false },
      { biosample_id: sampleB, is_readonly: true },
    ]);

    const afterInsert = await knex('zcc_user_access_control')
      .where({ user_id: userId, study_id: study.id })
      .orderBy('biosample_id');

    expect(afterInsert).toHaveLength(2);
    expect(afterInsert.find((r) => r.biosample_id === sampleA)?.is_readonly).toBe(0);
    expect(afterInsert.find((r) => r.biosample_id === sampleB)?.is_readonly).toBe(1);

    // update B to writable
    await client.updateUserSampleAccess(userId, study.id, [
      { biosample_id: sampleB, is_readonly: false },
    ]);

    const afterUpdate = await knex('zcc_user_access_control')
      .where({ user_id: userId, study_id: study.id, biosample_id: sampleB })
      .first();
    expect(afterUpdate.is_readonly).toBe(0);
  });

  it('getUserScopeAccess returns rows for user', async () => {
    const userId = randomUUID();
    const scopeId = randomUUID();

    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'Scope',
      family_name: 'Reader',
      email: `scopereader.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    const appId = randomUUID();
    await knex('zcc_application').insert({ id: appId, name: 'Perms' });
    await knex('zcc_scope').insert({ id: scopeId, application_id: appId, name: 'data.view' });
    await knex('zcc_user_scope_xref').insert({ user_id: userId, scope_id: scopeId });

    const list = await client.getUserScopeAccess(userId);
    expect(Array.isArray(list)).toBe(true);
    expect(list.length).toBeGreaterThan(0);
    expect(list[0]).toHaveProperty('scope_id', scopeId);
    expect(list[0]).toHaveProperty('scope_name', 'data.view');
  });

  // joint and aggregation testing
  it('getUserAppRoleScopes groups roles and scopes under each application', async () => {
    // app -> role -> scope -> user
    const appId = randomUUID();
    const roleId = randomUUID();
    const scopeId = randomUUID();
    const userId = randomUUID();

    await knex('zcc_application').insert({ id: appId, name: 'Curation' });
    await knex('zcc_role').insert({
      id: roleId,
      application_id: appId,
      name: 'Curator',
      is_active: 1,
      is_pseudo: 0,
    });
    await knex('zcc_scope').insert({
      id: scopeId,
      application_id: appId,
      name: 'curation.sample.read',
    });
    await knex('zcc_role_scope_xref').insert({ role_id: roleId, scope_id: scopeId });

    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'Role',
      family_name: 'Holder',
      email: `role.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });
    await knex('zcc_user_role_xref').insert({ user_id: userId, role_id: roleId });

    const tree = await client.getUserAppRoleScopes(userId);
    expect(Array.isArray(tree)).toBe(true);
    expect(tree[0]).toEqual(
      expect.objectContaining({
        appId,
        appName: 'Curation',
      }),
    );
    expect(tree[0].roles[0]).toEqual(
      expect.objectContaining({
        roleId,
        roleName: 'Curator',
      }),
    );
    expect(tree[0].roles[0].scopes[0]).toEqual(
      expect.objectContaining({
        scopeId,
        scopeName: 'curation.sample.read',
      }),
    );
  });

  it('updateUserGroups replaces groups and syncs roles/scopes', async () => {
    // groups -> roles -> scopes
    const userId = randomUUID();
    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'Group',
      family_name: 'Changer',
      email: `group.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    const appId = randomUUID();
    await knex('zcc_application').insert({ id: appId, name: 'Reports' });

    const roleReader = randomUUID();
    const roleWriter = randomUUID();
    await knex('zcc_role').insert([
      { id: roleReader, application_id: appId, name: 'Reader', is_active: 1, is_pseudo: 0 },
      { id: roleWriter, application_id: appId, name: 'Writer', is_active: 1, is_pseudo: 0 },
    ]);

    const scopeRead = randomUUID();
    const scopeWrite = randomUUID();
    await knex('zcc_scope').insert([
      { id: scopeRead, application_id: appId, name: 'report.read' },
      { id: scopeWrite, application_id: appId, name: 'report.write' },
    ]);
    await knex('zcc_role_scope_xref').insert([
      { role_id: roleReader, scope_id: scopeRead },
      { role_id: roleWriter, scope_id: scopeWrite },
    ]);

    const groupAnalysts = randomUUID();
    const groupEditors = randomUUID();
    await knex('zcc_group').insert([
      { id: groupAnalysts, name: 'Analysts', is_active: 1 },
      { id: groupEditors, name: 'Editors', is_active: 1 },
    ]);
    await knex('zcc_group_role_xref').insert([
      { group_id: groupAnalysts, role_id: roleReader },
      { group_id: groupEditors, role_id: roleWriter },
    ]);

    await knex('zcc_user_group_xref').insert({ user_id: userId, group_id: groupAnalysts });

    const result = await client.updateUserGroups(userId, ['Editors']);
    expect(result.groups).toEqual(['Editors']);
    expect(Array.isArray(result.groupIds)).toBe(true);

    const userGroups = await knex('zcc_user_group_xref').where({ user_id: userId });
    expect(userGroups).toHaveLength(1);

    const userRoles = await knex('zcc_user_role_xref').where({ user_id: userId });
    expect(userRoles).toHaveLength(1);

    const userScopes = await knex('zcc_user_scope_xref').where({ user_id: userId });
    expect(userScopes).toHaveLength(1);
    const s = await knex('zcc_scope').where({ id: userScopes[0].scope_id }).first();
    expect(s.name).toBe('report.write');
  });

  it('updateUserGroups with unknown group names rejects and writes nothing', async () => {
    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const userId = randomUUID();
    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'Group',
      family_name: 'None',
      email: `nogroup.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    // should throw because group names don’t resolve to ids
    await expect(client.updateUserGroups(userId, ['nope1', 'nope2'])).rejects.toThrow();

    // sanity: no links were created despite the attempt
    const links = await knex('zcc_user_group_xref').where({ user_id: userId });
    expect(links).toHaveLength(0);

    errSpy.mockRestore();
  });

  it('getRolesStudiesSamples returns roles with per-study sample lists and selected flags', async () => {
    // seed: role -> user; study + uac rows for the same user
    const userId = randomUUID();
    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'Study',
      family_name: 'Viewer',
      email: `study.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    const appId = randomUUID();
    await knex('zcc_application').insert({ id: appId, name: 'Data' });
    const roleId = randomUUID();
    await knex('zcc_role').insert({
      id: roleId,
      application_id: appId,
      name: 'Data User',
      is_active: 1,
      is_pseudo: 0,
    });
    await knex('zcc_user_role_xref').insert({ user_id: userId, role_id: roleId });

    // two studies
    const studyA = randomUUID();
    const studyB = randomUUID();
    await knex('zcc_study').insert([
      { id: studyA, name: 'Alpha' },
      { id: studyB, name: 'Beta' },
    ]);

    // sample rows (A1 selected, A2 not; B1 selected)
    const a1 = bio(`S-${randomUUID()}`);
    const a2 = bio(`S-${randomUUID()}`);
    const b1 = bio(`S-${randomUUID()}`);

    // add "catalog-like" rows and user rows (same user to satisfy FK)
    await knex('zcc_user_access_control').insert([
      {
        id: randomUUID(),
        user_id: userId,
        study_id: studyA,
        biosample_id: a1,
        patient_id: 'P1',
        is_readonly: 1,
      },
      {
        id: randomUUID(),
        user_id: userId,
        study_id: studyA,
        biosample_id: a2,
        patient_id: 'P2',
        is_readonly: 1,
      },
      {
        id: randomUUID(),
        user_id: userId,
        study_id: studyB,
        biosample_id: b1,
        patient_id: 'P3',
        is_readonly: 1,
      },
      {
        id: randomUUID(),
        user_id: userId,
        study_id: studyA,
        biosample_id: a1,
        patient_id: 'P1',
        is_readonly: 0,
      },
      {
        id: randomUUID(),
        user_id: userId,
        study_id: studyB,
        biosample_id: b1,
        patient_id: 'P3',
        is_readonly: 0,
      },
    ]);

    const result = await client.getRolesStudiesSamples(userId);
    expect(result).toHaveLength(1);
    expect(result[0].roleId).toBe(roleId);

    const alpha = result[0].studies.find((s: any) => s.studyId === studyA);
    expect(alpha.sampleLists[0].samples).toEqual(
      expect.arrayContaining([
        { id: a1, patient_id: 'P1', selected: true },
        { id: a2, patient_id: 'P2', selected: false },
      ]),
    );

    const beta = result[0].studies.find((s: any) => s.studyId === studyB);
    expect(beta.sampleLists[0].samples).toEqual(
      expect.arrayContaining([{ id: b1, patient_id: 'P3', selected: true }]),
    );
  });

  it('getAllUsersInfo returns array of user summaries with arrays for groups/apps/studies', async () => {
    // seed a tiny graph so GROUP_CONCAT has something to chew on
    const appId = randomUUID();
    const roleId = randomUUID();
    const groupId = randomUUID();
    const studyId = randomUUID();
    const userId = randomUUID();

    await knex('zcc_application').insert({ id: appId, name: 'MiniApp' });
    await knex('zcc_role').insert({
      id: roleId,
      application_id: appId,
      name: 'MiniRole',
      is_active: 1,
      is_pseudo: 0,
    });
    await knex('zcc_group').insert({ id: groupId, name: 'MiniGroup', is_active: 1 });
    await knex('zcc_group_role_xref').insert({ group_id: groupId, role_id: roleId });

    await knex('zcc_study').insert({ id: studyId, name: 'MiniStudy' });

    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'Mini',
      family_name: 'User',
      email: `mini.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    await knex('zcc_user_group_xref').insert({ user_id: userId, group_id: groupId });
    await knex('zcc_user_role_xref').insert({ user_id: userId, role_id: roleId });
    await knex('zcc_user_access_control').insert({
      id: randomUUID(),
      user_id: userId,
      study_id: studyId,
      biosample_id: `S-${randomUUID()}`,
      patient_id: 'P4',
      is_readonly: 0,
    });

    const data = await client.getAllUsersInfo();
    expect(Array.isArray(data)).toBe(true);
    // find our user
    const row = data.find((u) => u.id === userId);
    expect(row).toBeTruthy();
    expect(Array.isArray(row.groups)).toBe(true);
    expect(Array.isArray(row.applications)).toBe(true);
    expect(Array.isArray(row.studies)).toBe(true);
  });
});

// integration testing
describe('UsersClient Database Integration Testing', () => {
  let knex: Knex;
  let client: UsersClient;

  beforeAll(() => {
    knex = makeKnexFromEnv();
    client = new UsersClient(knex);
  });

  afterAll(async () => {
    if (knex) {
      await knex.destroy();
    }
  });

  beforeEach(async () => {
    await knex.raw('START TRANSACTION');
  });

  afterEach(async () => {
    // rollback any writes from the test
    await knex.raw('ROLLBACK');

    // get all test data that i entered in the db to delete
    const testApps = await knex('zcc_application')
      .where('name', 'like', `${RUN_TAG}_%`)
      .select('id');
    const testRoles = await knex('zcc_role').where('name', 'like', `${RUN_TAG}_%`).select('id');
    const testScopes = await knex('zcc_scope').where('name', 'like', `${RUN_TAG}_%`).select('id');
    const testGroups = await knex('zcc_group').where('name', 'like', `${RUN_TAG}_%`).select('id');
    const testStudies = await knex('zcc_study').where('name', 'like', `${RUN_TAG}_%`).select('id');
    const testUsers = await knex('zcc_user').where('id', 'like', `${RUN_TAG}_%`).select('id');

    const appIds = testApps.map((a) => a.id);
    const roleIds = testRoles.map((r) => r.id);
    const scopeIds = testScopes.map((s) => s.id);
    const groupIds = testGroups.map((g) => g.id);
    const studyIds = testStudies.map((s) => s.id);
    const userIds = testUsers.map((u) => u.id);

    if (userIds.length > 0) {
      await knex('zcc_user_access_control').whereIn('user_id', userIds).delete();
      await knex('zcc_user_role_xref').whereIn('user_id', userIds).delete();
      await knex('zcc_user_scope_xref').whereIn('user_id', userIds).delete();
      await knex('zcc_user_group_xref').whereIn('user_id', userIds).delete();
    }

    if (groupIds.length > 0) {
      await knex('zcc_group_role_xref').whereIn('group_id', groupIds).delete();
    }

    if (roleIds.length > 0) {
      await knex('zcc_role_scope_xref').whereIn('role_id', roleIds).delete();
    }

    if (scopeIds.length > 0) {
      await knex('zcc_user_scope_xref').whereIn('scope_id', scopeIds).delete();
    }

    if (roleIds.length > 0) {
      await knex('zcc_user_role_xref').whereIn('role_id', roleIds).delete();
    }

    if (groupIds.length > 0) {
      await knex('zcc_user_group_xref').whereIn('group_id', groupIds).delete();
    }

    if (userIds.length > 0) await knex('zcc_user').whereIn('id', userIds).delete();
    if (roleIds.length > 0) await knex('zcc_role').whereIn('id', roleIds).delete();
    if (scopeIds.length > 0) await knex('zcc_scope').whereIn('id', scopeIds).delete();
    if (groupIds.length > 0) await knex('zcc_group').whereIn('id', groupIds).delete();
    if (studyIds.length > 0) await knex('zcc_study').whereIn('id', studyIds).delete();
    if (appIds.length > 0) await knex('zcc_application').whereIn('id', appIds).delete();
  });

  it('When user is added to groups, roles and scopes are inherited', async () => {
    // create test data with random numbers as the ids
    const userId = randomUUID();
    const appId1 = randomUUID();
    const appId2 = randomUUID();
    const roleId1 = randomUUID();
    const roleId2 = randomUUID();
    const scopeId1 = randomUUID();
    const scopeId2 = randomUUID();
    const groupId1 = randomUUID();
    const groupId2 = randomUUID();

    // test user
    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'MultiGroup',
      family_name: 'User',
      email: `multigroup.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    // create first application, role, and scope
    await knex('zcc_application').insert({ id: appId1, name: `${RUN_TAG}_App1` });
    await knex('zcc_role').insert({
      id: roleId1,
      application_id: appId1,
      name: `${RUN_TAG}_Role1`,
      is_active: 1,
      is_pseudo: 0,
    });
    await knex('zcc_scope').insert({
      id: scopeId1,
      application_id: appId1,
      name: `${RUN_TAG}_scope1.access`,
    });
    await knex('zcc_role_scope_xref').insert({ role_id: roleId1, scope_id: scopeId1 });

    // create second application, role, and scope
    await knex('zcc_application').insert({ id: appId2, name: `${RUN_TAG}_App2` });
    await knex('zcc_role').insert({
      id: roleId2,
      application_id: appId2,
      name: `${RUN_TAG}_Role2`,
      is_active: 1,
      is_pseudo: 0,
    });
    await knex('zcc_scope').insert({
      id: scopeId2,
      application_id: appId2,
      name: `${RUN_TAG}_scope2.access`,
    });
    await knex('zcc_role_scope_xref').insert({ role_id: roleId2, scope_id: scopeId2 });

    // Create groups and link to roles
    await knex('zcc_group').insert([
      { id: groupId1, name: `${RUN_TAG}_Group1`, is_active: 1 },
      { id: groupId2, name: `${RUN_TAG}_Group2`, is_active: 1 },
    ]);

    // give the groups the same inherited roles
    await knex('zcc_group_role_xref').insert([
      { group_id: groupId1, role_id: roleId1 },
      { group_id: groupId2, role_id: roleId2 },
    ]);

    // add user to first group
    await client.updateUserGroups(userId, [`${RUN_TAG}_Group1`]);

    //check if the roles and scopes are inherited correclty
    let userRoles = await knex('zcc_user_role_xref').where({ user_id: userId });
    let userScopes = await knex('zcc_user_scope_xref').where({ user_id: userId });
    expect(userRoles).toHaveLength(1);
    expect(userRoles[0].role_id).toBe(roleId1);
    expect(userScopes).toHaveLength(1);
    expect(userScopes[0].scope_id).toBe(scopeId1);

    // add user to both groups
    await client.updateUserGroups(userId, [`${RUN_TAG}_Group1`, `${RUN_TAG}_Group2`]);

    //check that the roles and scopes dont duplicate and that both are added
    userRoles = await knex('zcc_user_role_xref').where({ user_id: userId });
    userScopes = await knex('zcc_user_scope_xref').where({ user_id: userId });

    expect(userRoles).toHaveLength(2);
    expect(userRoles.map((r) => r.role_id).sort()).toEqual([roleId1, roleId2].sort());

    expect(userScopes).toHaveLength(2);
    expect(userScopes.map((s) => s.scope_id).sort()).toEqual([scopeId1, scopeId2].sort());

    // check that only 1 of each role and scope is added in the db for the user
    const roleIds = userRoles.map((r) => r.role_id);
    const scopeIds = userScopes.map((s) => s.scope_id);
    expect(roleIds).toEqual([...new Set(roleIds)]);
    expect(scopeIds).toEqual([...new Set(scopeIds)]);

    // check that both the groups show the roles and scopes even tho its the same
    const appRoleScopes = await client.getUserAppRoleScopes(userId);
    expect(appRoleScopes).toHaveLength(2);

    const app1 = appRoleScopes.find((a) => a.appId === appId1);
    const app2 = appRoleScopes.find((a) => a.appId === appId2);

    expect(app1?.roles).toHaveLength(1);
    expect(app1?.roles[0].roleId).toBe(roleId1);
    expect(app1?.roles[0].scopes).toHaveLength(1);
    expect(app1?.roles[0].scopes[0].scopeId).toBe(scopeId1);

    expect(app2?.roles).toHaveLength(1);
    expect(app2?.roles[0].roleId).toBe(roleId2);
    expect(app2?.roles[0].scopes).toHaveLength(1);
    expect(app2?.roles[0].scopes[0].scopeId).toBe(scopeId2);
  });

  it('Add user to groups, then make user inactive, make user active again and check groups are still there', async () => {
    // create test data
    const userId = randomUUID();
    const appId = randomUUID();
    const roleId = randomUUID();
    const scopeId = randomUUID();
    const groupId = randomUUID();

    // user
    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'Status',
      family_name: 'Changer',
      email: `status.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    // application, role, and scope
    await knex('zcc_application').insert({ id: appId, name: `${RUN_TAG}_StatusApp` });
    await knex('zcc_role').insert({
      id: roleId,
      application_id: appId,
      name: `${RUN_TAG}_StatusRole`,
      is_active: 1,
      is_pseudo: 0,
    });
    await knex('zcc_scope').insert({
      id: scopeId,
      application_id: appId,
      name: `${RUN_TAG}_status.access`,
    });
    await knex('zcc_role_scope_xref').insert({ role_id: roleId, scope_id: scopeId });

    // create group and link to role
    await knex('zcc_group').insert({ id: groupId, name: `${RUN_TAG}_StatusGroup`, is_active: 1 });
    await knex('zcc_group_role_xref').insert({ group_id: groupId, role_id: roleId });

    // add user to group
    await client.updateUserGroups(userId, [`${RUN_TAG}_StatusGroup`]);

    // check that the user has the group and inherits roles and scopes correctly
    let userGroups = await knex('zcc_user_group_xref').where({ user_id: userId });
    let userRoles = await knex('zcc_user_role_xref').where({ user_id: userId });
    let userScopes = await knex('zcc_user_scope_xref').where({ user_id: userId });

    expect(userGroups).toHaveLength(1);
    expect(userGroups[0].group_id).toBe(groupId);
    expect(userRoles).toHaveLength(1);
    expect(userRoles[0].role_id).toBe(roleId);
    expect(userScopes).toHaveLength(1);
    expect(userScopes[0].scope_id).toBe(scopeId);

    // make user inactive
    await client.updateUserStatus(userId);

    // check that user is inactive in db
    const inactiveUser = await client.getUserDetails(userId);
    expect(inactiveUser?.is_active).toBe(0);

    // check that groups roles and scopes are still there
    userGroups = await knex('zcc_user_group_xref').where({ user_id: userId });
    userRoles = await knex('zcc_user_role_xref').where({ user_id: userId });
    userScopes = await knex('zcc_user_scope_xref').where({ user_id: userId });

    expect(userGroups).toHaveLength(1);
    expect(userGroups[0].group_id).toBe(groupId);
    expect(userRoles).toHaveLength(1);
    expect(userRoles[0].role_id).toBe(roleId);
    expect(userScopes).toHaveLength(1);
    expect(userScopes[0].scope_id).toBe(scopeId);

    // make user active again
    await client.updateUserStatus(userId);

    // check that user is active = 1
    const activeUser = await client.getUserDetails(userId);
    expect(activeUser?.is_active).toBe(1);

    // check user still has groups roles and scopes
    userGroups = await knex('zcc_user_group_xref').where({ user_id: userId });
    userRoles = await knex('zcc_user_role_xref').where({ user_id: userId });
    userScopes = await knex('zcc_user_scope_xref').where({ user_id: userId });

    expect(userGroups).toHaveLength(1);
    expect(userGroups[0].group_id).toBe(groupId);
    expect(userRoles).toHaveLength(1);
    expect(userRoles[0].role_id).toBe(roleId);
    expect(userScopes).toHaveLength(1);
    expect(userScopes[0].scope_id).toBe(scopeId);
  });

  // test where user adds groups, then adds individual scopes then adds samples
  it('Assign user to groups, check role and scope inheritance, give sample access', async () => {
    const userId = randomUUID();
    const appId = randomUUID();
    const roleId = randomUUID();
    const scopeId = randomUUID();
    const groupId = randomUUID();
    const studyId = randomUUID();

    // create user
    await knex('zcc_user').insert({
      id: userId,
      azure_id: randomUUID(),
      given_name: 'Integration',
      family_name: 'Tester',
      email: `integration.${userId}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    // create application, roles and scopes
    await knex('zcc_application').insert({ id: appId, name: `${RUN_TAG}_IntegrationApp` });
    await knex('zcc_role').insert({
      id: roleId,
      application_id: appId,
      name: `${RUN_TAG}_IntegrationRole`,
      is_active: 1,
      is_pseudo: 0,
    });
    await knex('zcc_scope').insert({
      id: scopeId,
      application_id: appId,
      name: `${RUN_TAG}_integration.data.access`,
    });
    await knex('zcc_role_scope_xref').insert({ role_id: roleId, scope_id: scopeId });

    // create group and link to role
    await knex('zcc_group').insert({
      id: groupId,
      name: `${RUN_TAG}_IntegrationGroup`,
      is_active: 1,
    });
    await knex('zcc_group_role_xref').insert({ group_id: groupId, role_id: roleId });

    // create study
    await knex('zcc_study').insert({ id: studyId, name: `${RUN_TAG}_IntegrationStudy` });

    // create a sample
    const sampleId = bio(`INTEGRATION_SAMPLE_${randomUUID()}`);
    const patientId = `P${randomUUID().slice(0, 8)}`;

    // create a random user
    const User2 = randomUUID();
    await knex('zcc_user').insert({
      id: User2,
      azure_id: randomUUID(),
      given_name: 'User2',
      family_name: 'User',
      email: `User2.${User2}@example.com`,
      is_active: 1,
      title: null,
      avatar_source: null,
    });

    // insert a sample access for user2
    await knex('zcc_user_access_control').insert({
      id: randomUUID(),
      user_id: User2,
      study_id: studyId,
      biosample_id: sampleId,
      patient_id: patientId,
      is_readonly: 0,
    });

    // add user to group
    await client.updateUserGroups(userId, [`${RUN_TAG}_IntegrationGroup`]);

    // check that user inherited role and scope from group
    const userRoles = await knex('zcc_user_role_xref').where({ user_id: userId });
    expect(userRoles).toHaveLength(1);
    expect(userRoles[0].role_id).toBe(roleId);

    const userScopes = await knex('zcc_user_scope_xref').where({ user_id: userId });
    expect(userScopes).toHaveLength(1);
    expect(userScopes[0].scope_id).toBe(scopeId);

    // add individual scope access thats not inherited
    const directScopeId = randomUUID();
    await knex('zcc_scope').insert({
      id: directScopeId,
      application_id: appId,
      name: `${RUN_TAG}_direct.scope.access`,
    });
    await client.updateUserScopes(userId, `${RUN_TAG}_direct.scope.access`, true);

    // check that user now has individual and group scopes
    const allUserScopes = await knex('zcc_user_scope_xref').where({ user_id: userId });
    expect(allUserScopes).toHaveLength(2);
    const scopeIds = allUserScopes.map((s) => s.scope_id).sort();
    expect(scopeIds).toEqual([scopeId, directScopeId].sort());

    // give user sample access
    await client.updateUserSampleAccess(userId, studyId, [
      {
        biosample_id: sampleId,
        is_readonly: false,
      },
    ]);

    // check that user can see the sample through getRolesStudiesSamples
    const userStudyData = await client.getRolesStudiesSamples(userId);
    expect(userStudyData).toHaveLength(1);

    const study = userStudyData[0].studies.find((s) => s.studyId === studyId);
    expect(study).toBeTruthy();
    expect(study.studyId).toBe(studyId);

    const sample = study.sampleLists[0].samples.find((s) => s.id === sampleId);
    expect(sample).toBeTruthy();
    expect(sample.selected).toBe(true);
    expect(sample.patient_id).toBeTruthy();
  });
});
