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

describe('UsersClient Integration and Database Unit Testing', () => {
  let knex: Knex;
  let client: UsersClient;

  beforeAll(() => {
    knex = makeKnexFromEnv();
    client = new UsersClient(knex);
  });

  afterAll(async () => {
    await knex?.destroy();
  });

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
      { id: randomUUID(), user_id: userId, study_id: studyA, biosample_id: a1, is_readonly: 1 },
      { id: randomUUID(), user_id: userId, study_id: studyA, biosample_id: a2, is_readonly: 1 },
      { id: randomUUID(), user_id: userId, study_id: studyB, biosample_id: b1, is_readonly: 1 },
      { id: randomUUID(), user_id: userId, study_id: studyA, biosample_id: a1, is_readonly: 0 },
      { id: randomUUID(), user_id: userId, study_id: studyB, biosample_id: b1, is_readonly: 0 },
    ]);

    const result = await client.getRolesStudiesSamples(userId);
    expect(result).toHaveLength(1);
    expect(result[0].roleId).toBe(roleId);

    const alpha = result[0].studies.find((s: any) => s.studyId === studyA);
    expect(alpha.sampleLists[0].samples).toEqual(
      expect.arrayContaining([
        { id: a1, selected: true },
        { id: a2, selected: false },
      ]),
    );

    const beta = result[0].studies.find((s: any) => s.studyId === studyB);
    expect(beta.sampleLists[0].samples).toEqual(
      expect.arrayContaining([{ id: b1, selected: true }]),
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
