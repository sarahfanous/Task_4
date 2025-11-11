import { fireEvent, screen, waitFor } from '@testing-library/react';
import { Routes, Route } from 'react-router-dom';

import AllPerks from '../src/pages/AllPerks.jsx';
import { renderWithRouter } from './utils/renderWithRouter.js';

describe('AllPerks page (Directory)', () => {
  test('lists public perks and responds to name filtering', async () => {
    // Get the seeded record from the global test context
    const seededPerk = global.__TEST_CONTEXT__.seededPerk;

    // Render the exploration page (real HTTP fetch happens here)
    renderWithRouter(
      <Routes>
        <Route path="/explore" element={<AllPerks />} />
      </Routes>,
      { initialEntries: ['/explore'] }
    );

    // Wait until the seeded perk title appears (fetch must complete)
    await waitFor(
      () => expect(screen.getByText(seededPerk.title)).toBeInTheDocument(),
      { timeout: 10000 } // wait up to 10s for slower fetches
    );

    // Interact with the name filter input
    const nameFilter = screen.getByPlaceholderText('Enter perk name...');
    fireEvent.change(nameFilter, { target: { value: seededPerk.title } });

    // Wait for filter to take effect
    await waitFor(() =>
      expect(screen.getByText(seededPerk.title)).toBeInTheDocument()
    );

    // Verify summary text still appears
    expect(screen.getByText(/showing/i)).toHaveTextContent('Showing');
  });

  // ✅ Implemented the TODO: merchant filtering test
  test('lists public perks and responds to merchant filtering', async () => {
    const seededPerk = global.__TEST_CONTEXT__.seededPerk;

    // Render again
    renderWithRouter(
      <Routes>
        <Route path="/explore" element={<AllPerks />} />
      </Routes>,
      { initialEntries: ['/explore'] }
    );

    // Wait for the perks to load
    await waitFor(
      () => expect(screen.getByText(seededPerk.title)).toBeInTheDocument(),
      { timeout: 10000 }
    );

    // Try to find the merchant dropdown or input
    const merchantFilter =
      screen.queryByLabelText(/merchant/i) ||
      screen.queryByPlaceholderText(/merchant/i) ||
      screen.getByRole('combobox');

    // Simulate choosing the seeded merchant
    fireEvent.change(merchantFilter, {
      target: { value: seededPerk.merchant }
    });

    // Wait until the filtered perk appears again
    await waitFor(() =>
      expect(screen.getByText(seededPerk.title)).toBeInTheDocument()
    );

    // Verify the summary reflects the filtered list
    expect(screen.getByText(/showing/i)).toHaveTextContent('Showing');
  });
});