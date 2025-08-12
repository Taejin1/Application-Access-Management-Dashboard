import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from './test-utils';
import { ThemeProvider } from '@mui/material/styles';
import { makeTheme } from './test-utils';
import ConfirmAccessModal from '@/Components/Pages/UserProfile/Data/ConfirmAccessModal';
import StudySampleDropdown from '@/Components/Pages/UserProfile/Data/StudySampleDropdown';

// Mocking the SimpleBar component to avoid rendering issues in tests
vi.mock('simplebar-react', () => ({
  default: ({ children, ...rest }: any) => (
    <div data-testid="simplebar-mock" {...rest}>
      {children}
    </div>
  ),
}));

// Mocking the API client methods used in the DataPermissionPage
const mockGet = vi.fn();
const mockUpdate = vi.fn().mockResolvedValue({});

// Mocking the usersClient API methods
vi.mock('@/Components/Pages/apiClients', () => ({
  usersClient: {
    getRolesStudiesSamples: (...a: any[]) => mockGet(...a),
    updateUserSampleAccess: (...a: any[]) => mockUpdate(...a),
  },
}));

// Importing the DataPermissionPage component to test
import DataPermissionPage from '@/Components/Pages/UserProfile/Data/DataPermissionPage';

// Test Data
// - S1 starts PARTIAL (1/2)
// - S2 starts NO ACCESS (0/2)
const FIRST_FETCH = [
  {
    studies: [
      {
        studyId: 'S1',
        studyName: 'Study A',
        sampleLists: [
          {
            samples: [
              { id: 'A1', patient_id: 'P1', selected: true },
              { id: 'A2', patient_id: 'P2', selected: false },
            ],
          },
        ],
      },
      {
        studyId: 'S2',
        studyName: 'Study B',
        sampleLists: [
          {
            samples: [
              { id: 'B1', patient_id: 'P3', selected: false },
              { id: 'B2', patient_id: 'P4', selected: false },
            ],
          },
        ],
      },
    ],
  },
];

// Helper to start the page with default initial data
function renderDataPage(route = '/users/abc-123/data') {
  mockGet.mockReset();
  mockUpdate.mockReset();
  mockGet.mockResolvedValueOnce(FIRST_FETCH);
  return renderWithProviders(<DataPermissionPage />, {
    route,
    path: '/users/:id/data',
  });
}

describe('DataPage Testing', () => {
  it('Give Full Access to Study A: Show FULL ACCESS', async () => {
    renderDataPage();
    await waitFor(() => expect(mockGet).toHaveBeenCalledWith('abc-123'));

    const summaryA = await screen.findByRole('button', { name: /Study A/i });
    await userEvent.click(summaryA);

    const containerA = summaryA.closest('.MuiAccordion-root') as HTMLElement;
    const regionA = within(containerA);

    const a2 = await regionA.findByRole('checkbox', { name: /P2.*A2/i });
    expect(a2).not.toBeChecked();
    await userEvent.click(a2);

    expect(await regionA.findByLabelText(/FULL ACCESS/i)).toBeInTheDocument();
  });

  it('Revoke Access: Sets NO ACCESS for a study', async () => {
    renderDataPage();
    await screen.findByText('Study A');

    const revokeBtns = await screen.findAllByRole('button', { name: /Revoke access/i });
    await userEvent.click(revokeBtns[0]);

    expect(await screen.findByText(/NO ACCESS/i)).toBeInTheDocument();
  });

  it('Partial Access: Shows PARTIAL ACCESS', async () => {
    renderDataPage();
    await screen.findByText('Study A');
    await screen.findByText('Study B');

    const summaryA = screen.getByRole('button', { name: /Study A/i });
    await userEvent.click(summaryA);
    const containerA = summaryA.closest('.MuiAccordion-root') as HTMLElement;
    const regionA = within(containerA);

    const a1 = await regionA.findByRole('checkbox', { name: /P1.*A1/i });
    expect(a1).toBeChecked();
    await userEvent.click(a1);
    expect(a1).not.toBeChecked();

    const summaryB = screen.getByRole('button', { name: /Study B/i });
    await userEvent.click(summaryB);
    const containerB = summaryB.closest('.MuiAccordion-root') as HTMLElement;
    const regionB = within(containerB);

    const b1 = await regionB.findByRole('checkbox', { name: /P3.*B1/i });
    expect(b1).not.toBeChecked();
    await userEvent.click(b1);
    expect(b1).toBeChecked();

    expect(await regionB.findByLabelText(/PARTIAL ACCESS/i)).toBeInTheDocument();
  });

  it('Search Bar: Filters Study A samples (A1 visible, A2/A3 hidden)', async () => {
    renderDataPage();
    await screen.findByText('Study A');

    const summaryA = screen.getByRole('button', { name: /Study A/i });
    await userEvent.click(summaryA);

    const containerA = summaryA.closest('.MuiAccordion-root') as HTMLElement;
    const regionA = within(containerA);

    const input = await screen.findByPlaceholderText(/Search patient ID or Sample ID/i);
    await userEvent.type(input, 'A1');

    expect(await regionA.findByText('A1')).toBeInTheDocument();
    expect(regionA.queryByText('A2')).not.toBeInTheDocument();
    expect(regionA.queryByText('A3')).not.toBeInTheDocument();
  });

  it('Reset (per-study)', async () => {
    renderDataPage();
    await screen.findByText('Study A');

    const summaryA = screen.getByRole('button', { name: /Study A/i });
    await userEvent.click(summaryA);

    const containerA = summaryA.closest('.MuiAccordion-root') as HTMLElement;
    const regionA = within(containerA);

    const a1 = await regionA.findByRole('checkbox', { name: /P1.*A1/i });
    expect(a1).toBeChecked();
    await userEvent.click(a1);
    expect(a1).not.toBeChecked();

    expect(await regionA.findByLabelText(/NO ACCESS/i)).toBeInTheDocument();
    const resetBtn = regionA.getByRole('button', { name: /^Reset$/i });
    await userEvent.click(resetBtn);
    expect(await regionA.findByLabelText(/PARTIAL ACCESS/i)).toBeInTheDocument();
  });

  it('Reset all changes (global): Reverts multiple studies to their initial states', async () => {
    renderDataPage();
    await screen.findByText('Study A');
    await screen.findByText('Study B');

    const fullBtns = await screen.findAllByRole('button', { name: /Give full access/i });
    await userEvent.click(fullBtns[0]);
    await userEvent.click(fullBtns[1]);

    const allResets = screen.getAllByRole('button', { name: /^Reset$/i });
    await userEvent.click(allResets[allResets.length - 1]); // pick the last one as the global

    expect(await screen.findByText(/PARTIAL ACCESS/i)).toBeInTheDocument();
    expect(await screen.findByText(/NO ACCESS/i)).toBeInTheDocument();
  });

  it('Update Access + Confirm Modal', async () => {
    mockGet.mockReset();
    mockUpdate.mockReset();

    // First fetch = initial state; subsequent fetches = after-save state
    const AFTER_SAVE = [
      {
        studies: [
          {
            studyId: 'S1',
            studyName: 'Study A',
            sampleLists: [
              {
                samples: [
                  { id: 'A1', patient_id: 'P1', selected: true },
                  { id: 'A2', patient_id: 'P2', selected: true }, // now checked
                ],
              },
            ],
          },
          {
            studyId: 'S2',
            studyName: 'Study B',
            sampleLists: [
              {
                samples: [
                  { id: 'B1', patient_id: 'P3', selected: false },
                  { id: 'B2', patient_id: 'P4', selected: false },
                ],
              },
            ],
          },
        ],
      },
    ];

    // First call → FIRST_FETCH; all subsequent calls → AFTER_SAVE
    mockGet.mockImplementationOnce(() => Promise.resolve(FIRST_FETCH));
    mockGet.mockImplementation(() => Promise.resolve(AFTER_SAVE));

    renderWithProviders(<DataPermissionPage />, {
      route: '/users/abc-123/data',
      path: '/users/:id/data',
    });

    await waitFor(() => expect(mockGet).toHaveBeenCalledWith('abc-123'));

    const summaryA = await screen.findByRole('button', { name: /Study A/i });
    await userEvent.click(summaryA);
    const containerA = summaryA.closest('.MuiAccordion-root') as HTMLElement;
    const regionA = within(containerA);
    const a2 = await regionA.findByRole('checkbox', { name: /P2.*A2/i });
    expect(a2).not.toBeChecked();
    await userEvent.click(a2);
    expect(a2).toBeChecked();

    await userEvent.click(screen.getByRole('button', { name: /Update access/i }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /^Confirm$/i }));

    await waitFor(() =>
      expect(mockUpdate).toHaveBeenCalledWith(
        'abc-123',
        'S1',
        expect.arrayContaining([{ biosample_id: 'A2', is_readonly: false }]),
      ),
    );

    expect(await regionA.findByLabelText(/FULL ACCESS/i)).toBeInTheDocument();
  });
});

describe('ConfirmAccessModal', () => {
  it('Shows per-study difference and triggers callbacks', async () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    const theme = makeTheme();

    render(
      <ThemeProvider theme={theme}>
        <ConfirmAccessModal
          open
          onClose={onClose}
          onConfirm={onConfirm}
          studyChanges={[
            {
              id: 'S1',
              name: 'Study A',
              icon: 'icon.png',
              oldCount: 1,
              newCount: 2,
              addedSamples: [{ id: 'A2', patient_id: 'P2' }],
              removedSamples: [],
            },
            {
              id: 'S2',
              name: 'Study B',
              icon: 'icon.png',
              oldCount: 3,
              newCount: 2,
              addedSamples: [],
              removedSamples: [{ id: 'B1', patient_id: 'P3' }],
            },
          ]}
        />
      </ThemeProvider>,
    );

    // Headings & summaries
    expect(await screen.findByText(/Confirm access updates/i)).toBeInTheDocument();
    expect(screen.getByText(/1 → 2 Samples/)).toBeInTheDocument();
    expect(screen.getByText(/\+1 Samples/)).toBeInTheDocument();
    expect(screen.getByText(/3 → 2 Samples/)).toBeInTheDocument();
    expect(screen.getByText(/-1 Samples/)).toBeInTheDocument();

    // Expand & see item
    await userEvent.click(screen.getByText('Study A'));
    expect(await screen.findByText('A2')).toBeInTheDocument();

    // Buttons
    await userEvent.click(screen.getByRole('button', { name: /Cancel/i }));
    expect(onClose).toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: /Confirm/i }));
    expect(onConfirm).toHaveBeenCalled();
  });
});

describe('StudySampleDropdown', () => {
  it('expands, toggles a sample, updates the count, and calls onSampleToggle', async () => {
    const onSampleToggle = vi.fn();
    const theme = makeTheme();

    render(
      <ThemeProvider theme={theme}>
        <StudySampleDropdown
          studyId="S1"
          studyName="Study A"
          accessLevel="NO ACCESS"
          sampleCount="1"
          totalSamples="2"
          iconSrc="icon.png"
          samples={[
            { id: 'A1', patient_id: 'P1', selected: true },
            { id: 'A2', patient_id: 'P2', selected: false },
          ]}
          onSampleToggle={onSampleToggle}
        />
      </ThemeProvider>,
    );

    // Check initial state
    expect(await screen.findByText(/1\/2\s+Samples selected/i)).toBeInTheDocument();

    // Expand the sample list
    await userEvent.click(screen.getByText(/Sample list/i));
    await userEvent.click(screen.getByText('A2'));

    // Check if the sample is now selected
    expect(await screen.findByText(/2\/2\s+Samples selected/i)).toBeInTheDocument();
    expect(onSampleToggle).toHaveBeenCalledWith('S1', 'A2', true);
  });
});
