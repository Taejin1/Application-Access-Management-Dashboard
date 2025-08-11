import React from 'react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { within } from '@testing-library/react';

// hoisted mock data for vi.mock factory
const { mockUsers, mockApplications, mockGroups } = vi.hoisted(() => ({
  mockUsers: [
    {
      id: '1',
      email: 'alice@example.com',
      fullName: 'Alice A',
      status: 'Active',
      groups: ['Clinics'],
      applications: ['AppX'],
      studies: ['Study 1', 'Study 2'],
    },
    {
      id: '2',
      email: 'bob@example.com',
      fullName: 'Bob B',
      status: 'Inactive',
      groups: ['Research'],
      applications: ['AppY'],
      studies: ['Study 3'],
    },
    {
      id: '3',
      email: 'chris@example.com',
      fullName: 'Chris C',
      status: 'Active',
      groups: ['Clinics', 'Research'],
      applications: ['AppZ'],
      studies: [],
    },
  ],
  mockApplications: ['AppX', 'AppY', 'AppZ'],
  mockGroups: [{ name: 'Clinics' }, { name: 'Research' }],
}));

//  make navigate() inert
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useNavigate: () => vi.fn() };
});

vi.mock('../Components/Pages/apiClients', () => ({
  usersClient: {
    getAllUsersInfo: vi.fn().mockResolvedValue(mockUsers),
    updateUserStatus: vi.fn().mockResolvedValue(void 0),
  },
  applicationsClient: {
    getAllApplications: vi.fn().mockResolvedValue(mockApplications),
  },
  groupsClient: {
    getAllGroups: vi.fn().mockResolvedValue(mockGroups),
  },
}));

// stub ChipCell to avoid width clunkyness in jsdom
vi.mock('../Components/Pages/Dashboard/ChipCell', () => ({
  __esModule: true,
  default: (props: any) => <div data-testid="chipcell-mock">{(props.items ?? []).join(', ')}</div>,
}));

// themes because its needed to not fail and idk how to import it here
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
      white: '#FFFFFF',
      red10: '#FFECEF',
      red200: '#D14343',
      yellow150: '#FFD666',
      yellow200: '#FFC936',
      green10: '#E8F8EF',
      green150: '#19A55F',
    },
  },
} as any;

function renderPage(ui: React.ReactElement) {
  return render(
    <ThemeProvider theme={testTheme}>
      <MemoryRouter>{ui}</MemoryRouter>
    </ThemeProvider>,
  );
}

import DashboardPage from '../Components/Pages/Dashboard/DashboardPage';

// self explanatory tests
describe('DashboardPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('renders headers and fetched users', async () => {
    renderPage(<DashboardPage />);

    expect(await screen.findByText('Alice A')).toBeInTheDocument();
    expect(screen.getByText('USER')).toBeInTheDocument();
    expect(screen.getByText('STATUS')).toBeInTheDocument();
    expect(screen.getByText('GROUP')).toBeInTheDocument();
    expect(screen.getByText('APPLICATIONS')).toBeInTheDocument();
    expect(screen.getByText('STUDIES')).toBeInTheDocument();
  });

  it('filters by search text', async () => {
    renderPage(<DashboardPage />);
    await screen.findByText('Alice A');

    const search = screen.getByPlaceholderText('Search Users');
    await userEvent.type(search, 'bob');

    expect(screen.getByText('Bob B')).toBeInTheDocument();
    expect(screen.queryByText('Alice A')).not.toBeInTheDocument();
    expect(screen.queryByText('Chris C')).not.toBeInTheDocument();
  });

  it('opens Sort menu and applies descending status', async () => {
    renderPage(<DashboardPage />);
    await screen.findByText('Alice A');

    await userEvent.click(screen.getByRole('button', { name: /sort by/i }));
    await userEvent.click(screen.getByLabelText('Status'));
    await userEvent.click(screen.getByLabelText('Descending'));
    await userEvent.click(screen.getByRole('button', { name: /^save$/i }));

    expect(screen.getByText('Bob B')).toBeInTheDocument();
  });

  it('opens Filter menu and filters by "Clinics"', async () => {
    renderPage(<DashboardPage />);
    await screen.findByText('Alice A');

    await userEvent.click(screen.getByRole('button', { name: /filter/i }));

    const menu = await screen.findByRole('menu');

    await userEvent.click(within(menu).getByText('Clinics'));

    await userEvent.click(within(menu).getByRole('button', { name: /^save$/i }));

    expect(screen.getByText('Alice A')).toBeInTheDocument();
    expect(screen.getByText('Chris C')).toBeInTheDocument();
    expect(screen.queryByText('Bob B')).not.toBeInTheDocument();
  });
});
