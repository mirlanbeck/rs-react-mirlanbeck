import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import SearchBar from './SearchBar';

function renderSearchBar() {
  const user = userEvent.setup();
  const onSearch = vi.fn();
  render(<SearchBar onSearch={onSearch} />);

  return {
    user,
    onSearch,
    cityInput: screen.getByRole('textbox', { name: /city/iu }),
    unitsSelect: screen.getByRole('combobox', { name: /units/iu }),
    searchButton: screen.getByRole('button', { name: /search/iu }),
  };
}

describe('SearchBar', () => {
  it('submits trimmed city with default metric units', async () => {
    const { user, onSearch, cityInput, searchButton } = renderSearchBar();

    await user.type(cityInput, '  Bishkek  ');
    await user.click(searchButton);

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('Bishkek', 'metric');
  });

  it('submits with units the user selected', async () => {
    const { user, onSearch, cityInput, unitsSelect, searchButton } = renderSearchBar();

    await user.type(cityInput, 'Bishkek');
    await user.selectOptions(unitsSelect, 'imperial');
    await user.click(searchButton);

    expect(onSearch).toHaveBeenCalledTimes(1);
    expect(onSearch).toHaveBeenCalledWith('Bishkek', 'imperial');
  });
});

describe('SearchBar: invalid input', () => {
  it('shows an error and does not submit an empty city', async () => {
    const { user, onSearch, cityInput, searchButton } = renderSearchBar();

    await user.click(searchButton);

    expect(onSearch).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter city name');
    expect(cityInput).toBeInvalid();
  });

  it('shows an error and does not submit a spaces-only city', async () => {
    const { user, onSearch, cityInput, searchButton } = renderSearchBar();

    await user.type(cityInput, '   ');
    await user.click(searchButton);

    expect(onSearch).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Enter city name');
    expect(cityInput).toBeInvalid();
  });

  it('clears the error when the user starts typing', async () => {
    const { user, cityInput, searchButton } = renderSearchBar();
    await user.click(searchButton);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.type(cityInput, 'B');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(cityInput).not.toBeInvalid();
  });
});
