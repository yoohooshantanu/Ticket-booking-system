import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { EVENT_CATEGORIES } from '../types';
import { SearchFilters } from './SearchFilters';

describe('SearchFilters', () => {
  it('submits selected category pill, name, and price range and resets cleanly', () => {
    const onSearch = vi.fn();
    const onReset = vi.fn();

    render(<SearchFilters onSearch={onSearch} onReset={onReset} />);

    fireEvent.change(screen.getByLabelText(/event name/i), {
      target: { value: 'Indie' },
    });
    fireEvent.click(screen.getByRole('button', { name: /concert/i }));
    fireEvent.change(screen.getByLabelText(/min price/i), {
      target: { value: '500' },
    });

    fireEvent.click(screen.getByRole('button', { name: /search events/i }));

    expect(onSearch).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Indie',
        category: EVENT_CATEGORIES.CONCERT,
        minPrice: '500',
      })
    );

    fireEvent.click(screen.getByRole('button', { name: /reset filters/i }));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(screen.getByLabelText(/event name/i)).toHaveValue('');
  });
});
