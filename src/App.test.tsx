import { render, screen } from '@testing-library/react';
import { App } from './App';
import { MemoryRouter } from 'react-router';

describe('App routing', () => {
  it('renders the characters page on /', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole('heading', { name: /characterspage/iu })).toBeInTheDocument();
  });
});
