import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Login from '../pages/Login';

// Mock useNavigate
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => jest.fn(),
}));

// Mock api
jest.mock('../services/api', () => ({
  default: {
    defaults: { headers: { common: {} } },
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
    post: jest.fn(),
  },
  authAPI: { login: jest.fn() },
}));

const renderLogin = () =>
  render(
    <BrowserRouter>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </BrowserRouter>
  );

describe('Login Page', () => {
  test('renders login form elements', () => {
    renderLogin();
    expect(screen.getByLabelText(/username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  });

  test('shows ERP System title', () => {
    renderLogin();
    expect(screen.getByText('ERP System')).toBeInTheDocument();
  });

  test('shows demo credentials section', () => {
    renderLogin();
    expect(screen.getByText(/demo credentials/i)).toBeInTheDocument();
  });

  test('allows typing in username field', () => {
    renderLogin();
    const input = screen.getByLabelText(/username/i);
    fireEvent.change(input, { target: { value: 'admin' } });
    expect(input.value).toBe('admin');
  });

  test('allows typing in password field', () => {
    renderLogin();
    const input = screen.getByLabelText(/password/i);
    fireEvent.change(input, { target: { value: 'admin123' } });
    expect(input.value).toBe('admin123');
  });

  test('sign in button is present and clickable', () => {
    renderLogin();
    const btn = screen.getByRole('button', { name: /sign in/i });
    expect(btn).toBeEnabled();
  });
});
