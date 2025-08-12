import { ReactNode } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { render } from '@testing-library/react';

export function makeTheme() {
  const theme = createTheme();
  // minimal fields used by ScrollableSection and some styled components
  (theme as any).colours = { core: { white: '#fff', black: '#000' } };
  return theme;
}

export function renderWithProviders(
  ui: ReactNode,
  { route = '/', path = '/' }: { route?: string; path?: string } = {},
) {
  const theme = makeTheme();
  return render(
    <ThemeProvider theme={theme}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path={path} element={ui as any} />
        </Routes>
      </MemoryRouter>
    </ThemeProvider>,
  );
}
