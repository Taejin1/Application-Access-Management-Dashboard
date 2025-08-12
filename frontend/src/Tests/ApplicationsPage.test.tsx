// src/Tests/ApplicationsPage.test.tsx
import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';

const base = createTheme();
const testTheme = {
  ...base,
  colours: {
    core: {
      grey10: '#FAFBFC',
      grey30: '#ECF0F3',
      grey50: '#CED8E2',
      grey100: '#8AA0B6',
      grey200: '#5A6B81',
      offBlack100: '#273957',
      offBlack200: '#030313',
      white: '#FFFFFF',
      red10: '#FFECEF',
      red200: '#D14343',
      yellow150: '#FFD666',
      yellow200: '#FFC936',
      green10: '#E8F8EF',
      green150: '#19A55F',
    },
    chips: {
      chipBlueText: '#1F313D',
      chipBlueBg: '#E6F0FF',
      chipGreyText: '#273957',
      chipGreyBg: '#ECF0F3',
      chipGreenText: '#19A55F',
      chipGreenBg: '#E8F8EF',
      chipRedText: '#D14343',
      chipRedBg: '#FFECEF',
    },
  },
} as any;

function renderPage(ui: React.ReactElement, route = '/users/abc-123') {
  return render(
    <ThemeProvider theme={testTheme}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/users/:id" element={ui} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
}

// Stubs
vi.mock('../Components/Pages/UserProfile/Data/DataPermissionPage', () => ({
  __esModule: true,
  default: () => <div data-testid="data-permission-page">Data page stub</div>,
}));

vi.mock('../Components/Pages/Dashboard/EditUserGroupsModal', () => ({
  __esModule: true,
  default: (props: any) =>
    props.open ? (
      <div role="dialog">
        <button type="button" onClick={() => props.onSave?.(['Clinics', 'Research'])}>
          Mock Save Groups
        </button>
      </div>
    ) : null,
}));

vi.mock('../Components/Pages/Dashboard/ChipCell', () => ({
  __esModule: true,
  default: (p: any) => <div data-testid="chipcell-mock">{(p.items ?? []).join(', ')}</div>,
}));

vi.mock('notistack', () => ({
  useSnackbar: () => ({ enqueueSnackbar: vi.fn() }),
  SnackbarProvider: ({ children }: any) => children,
}));

// Test data
const {
  mockApps,
  mockUserAppRoles,
  mockUserScopeAccess,
  mockAllScopes,
  mockUserDetails,
  mockUserGroups,
} = vi.hoisted(() => ({
  mockApps: [
    { id: 'app-1', name: 'ZeroDash' },
    { id: 'app-2', name: 'DataPilot' },
  ],
  mockUserAppRoles: [
    {
      appId: 'app-1',
      appName: 'ZeroDash',
      roles: [
        {
          roleName: 'Reader',
          scopes: [{ scopeId: 's2', scopeName: 'curation.bar.write' }],
        },
      ],
    },
    { appId: 'app-2', appName: 'DataPilot', roles: [] },
  ],

  mockUserScopeAccess: [{ scope_id: 's1' }],
  mockAllScopes: [
    { id: 's1', name: 'common.foo.read', applicationId: 'app-1' },
    { id: 's2', name: 'curation.bar.write', applicationId: 'app-1' },
    { id: 's3', name: 'clinical.baz.read', applicationId: 'app-1' },
    { id: 't1', name: 'file.x.read', applicationId: 'app-2' },
  ],
  mockUserDetails: {
    id: 'abc-123',
    name: 'Alice Admin',
    email: 'alice@example.com',
    is_active: true,
  },
  mockUserGroups: [{ name: 'Clinics' }],
}));

// Mock functions
const {
  applicationsGetAll,
  usersGetUserAppRoleScopes,
  usersGetUserScopeAccess,
  usersUpdateUserScopes,
  usersGetUserDetails,
  groupsGetGroupsByUserId,
  scopesGetAllScopes,
} = vi.hoisted(() => ({
  applicationsGetAll: vi.fn(),
  usersGetUserAppRoleScopes: vi.fn(),
  usersGetUserScopeAccess: vi.fn(),
  usersUpdateUserScopes: vi.fn(),
  usersGetUserDetails: vi.fn(),
  groupsGetGroupsByUserId: vi.fn(),
  scopesGetAllScopes: vi.fn(),
}));

// apiClients mocks
vi.mock('@/Components/Pages/apiClients', () => ({
  applicationsClient: {
    getAllApplications: (...a: any[]) => applicationsGetAll(...a),
  },
  usersClient: {
    getUserAppRoleScopes: (...a: any[]) => usersGetUserAppRoleScopes(...a),
    getUserScopeAccess: (...a: any[]) => usersGetUserScopeAccess(...a),
    updateUserScopes: (...a: any[]) => usersUpdateUserScopes(...a),
    getUserDetails: (...a: any[]) => usersGetUserDetails(...a),
  },
  groupsClient: {
    getGroupsByUserId: (...a: any[]) => groupsGetGroupsByUserId(...a),
  },
  scopesClient: {
    getAllScopes: (...a: any[]) => scopesGetAllScopes(...a),
  },
}));

// Mock importing relative path
vi.mock('../Components/Pages/apiClients', () => ({
  applicationsClient: {
    getAllApplications: (...a: any[]) => applicationsGetAll(...a),
  },
  usersClient: {
    getUserAppRoleScopes: (...a: any[]) => usersGetUserAppRoleScopes(...a),
    getUserScopeAccess: (...a: any[]) => usersGetUserScopeAccess(...a),
    updateUserScopes: (...a: any[]) => usersUpdateUserScopes(...a),
    getUserDetails: (...a: any[]) => usersGetUserDetails(...a),
  },
  groupsClient: {
    getGroupsByUserId: (...a: any[]) => groupsGetGroupsByUserId(...a),
  },
  scopesClient: {
    getAllScopes: (...a: any[]) => scopesGetAllScopes(...a),
  },
}));

// Test
import ApplicationsDataGroup from '../Components/Pages/UserProfile/UserProfileHeader/ApplicationsDataGroup';

describe('Applications tab (ApplicationsDataGroup)', () => {
  beforeEach(() => {
    applicationsGetAll.mockReset().mockResolvedValue(mockApps);
    usersGetUserAppRoleScopes.mockReset().mockResolvedValue(mockUserAppRoles);
    usersGetUserScopeAccess.mockReset().mockResolvedValue(mockUserScopeAccess);
    usersUpdateUserScopes.mockReset().mockResolvedValue(void 0);
    usersGetUserDetails.mockReset().mockResolvedValue(mockUserDetails);
    groupsGetGroupsByUserId.mockReset().mockResolvedValue(mockUserGroups);
    scopesGetAllScopes.mockReset().mockResolvedValue(mockAllScopes);
  });

  it('loads applications & groups, renders app rows', async () => {
    renderPage(<ApplicationsDataGroup />);

    await waitFor(() => expect(applicationsGetAll).toHaveBeenCalled());
    await waitFor(() => expect(usersGetUserAppRoleScopes).toHaveBeenCalled());
    await waitFor(() => expect(groupsGetGroupsByUserId).toHaveBeenCalledWith('abc-123'));

    expect(await screen.findByText('Clinics')).toBeInTheDocument();
    expect(await screen.findByAltText(/ZeroDash logo/i)).toBeInTheDocument();
    expect(await screen.findByAltText(/DataPilot logo/i)).toBeInTheDocument();
  });

  it('Edit groups flow updates chips after modal save', async () => {
    renderPage(<ApplicationsDataGroup />);
    await screen.findByText('Clinics');

    await userEvent.click(screen.getByRole('button', { name: /edit/i }));
    await userEvent.click(await screen.findByRole('button', { name: /mock save groups/i }));

    expect(await screen.findByText('Research')).toBeInTheDocument();
  });

  it('switching tab to Data renders the data page (stubbed)', async () => {
    renderPage(<ApplicationsDataGroup />);
    await userEvent.click(screen.getByRole('tab', { name: /^Data$/i }));
    expect(await screen.findByTestId('data-permission-page')).toBeInTheDocument();
  });

  it('opens the Edit Groups modal (dialog) when clicking EDIT', async () => {
    renderPage(<ApplicationsDataGroup />);
    await userEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  it('you can switch to Data and back to Applications', async () => {
    renderPage(<ApplicationsDataGroup />);

    await userEvent.click(screen.getByRole('tab', { name: /^Data$/i }));
    expect(await screen.findByTestId('data-permission-page')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('tab', { name: /^Applications$/i }));
    expect(await screen.findByAltText(/ZeroDash logo/i)).toBeInTheDocument();
  });

  it('toggles an app accordion via aria-expanded', async () => {
    renderPage(<ApplicationsDataGroup />);

    const zeroHeader = (await screen.findAllByRole('button', { name: /ZeroDash/i }))[0];
    const initial = zeroHeader.getAttribute('aria-expanded') === 'true';

    await userEvent.click(zeroHeader);
    expect(zeroHeader).toHaveAttribute('aria-expanded', initial ? 'false' : 'true');

    await userEvent.click(zeroHeader);
    expect(zeroHeader).toHaveAttribute('aria-expanded', initial ? 'true' : 'false');
  });

  it('Applications tab is selected by default', async () => {
    renderPage(<ApplicationsDataGroup />);
    const appsTab = screen.getByRole('tab', { name: /Applications/i });
    expect(appsTab).toHaveAttribute('aria-selected', 'true');
  });
});
