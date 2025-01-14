import React from 'react';
import { render, screen, fireEvent } from '../../types/test-utils';
import Auth from './Auth';
import { auth } from '../../firebaseConfig';

// Mock Firebase Authentication
jest.mock('../../firebaseConfig', () => ({
  auth: {
    createUserWithEmailAndPassword: jest.fn(),
    signInWithEmailAndPassword: jest.fn(),
  },
}));

describe('Auth', () => {
  it('renders the Auth component', () => {
    render(<Auth />);
    
    expect(screen.getByText('Sign In')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByText('Sign In')).toBeInTheDocument();
    expect(screen.getByText('Switch to Sign Up')).toBeInTheDocument();
  });

  it('allows users to sign up', async () => {
    (auth.createUserWithEmailAndPassword as jest.Mock).mockResolvedValueOnce({ user: {} });
    
    render(<Auth />);
    
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByText('Sign Up'));

    expect(auth.createUserWithEmailAndPassword).toHaveBeenCalledWith('test@example.com', 'password123');
  });

  it('allows users to sign in', async () => {
    (auth.signInWithEmailAndPassword as jest.Mock).mockResolvedValueOnce({ user: {} });
    
    render(<Auth />);
    
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByText('Sign In'));

    expect(auth.signInWithEmailAndPassword).toHaveBeenCalledWith('test@example.com', 'password123');
  });

  it('displays an error message on sign up failure', async () => {
    (auth.createUserWithEmailAndPassword as jest.Mock).mockRejectedValueOnce(new Error('Sign up failed'));
    
    render(<Auth />);
    
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByText('Sign Up'));

    expect(await screen.findByText('Sign up failed')).toBeInTheDocument();
  });

  it('displays an error message on sign in failure', async () => {
    (auth.signInWithEmailAndPassword as jest.Mock).mockRejectedValueOnce(new Error('Sign in failed'));
    
    render(<Auth />);
    
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByText('Sign In'));

    expect(await screen.findByText('Sign in failed')).toBeInTheDocument();
  });

  it('switches between sign up and sign in', () => {
    render(<Auth />);
    
    fireEvent.click(screen.getByText('Switch to Sign Up'));
    expect(screen.getByText('Sign Up')).toBeInTheDocument();
    expect(screen.getByText('Switch to Sign In')).toBeInTheDocument();
  });
}); 