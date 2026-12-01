import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MockedProvider } from '@apollo/client/testing/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AuthProvider } from '../auth/AuthContext';
import { LOGIN } from '../graphql/auth';
import { LoginPage } from './LoginPage';

const mocks = [
  {
    request: {
      query: LOGIN,
      variables: { input: { email: 'ada@example.com', password: 'wrong-password' } },
    },
    result: {
      errors: [{ message: 'Invalid email or password', extensions: { code: 'UNAUTHENTICATED' } }],
    },
  },
];

function renderLogin() {
  return render(
    <MockedProvider mocks={mocks}>
      <MemoryRouter>
        <AuthProvider>
          <LoginPage />
        </AuthProvider>
      </MemoryRouter>
    </MockedProvider>,
  );
}

describe('LoginPage', () => {
  it('shows the server error for bad credentials', async () => {
    const user = userEvent.setup();
    renderLogin();

    await user.type(screen.getByPlaceholderText('Password'), 'wrong-password');
    await user.click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument();
  });
});
