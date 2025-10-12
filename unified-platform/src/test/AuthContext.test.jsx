import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../contexts/AuthContext';
import { ethers } from 'ethers';

// Mock components for testing
const TestComponent = () => {
    const { user, loading, error, connectWallet, disconnectWallet, isAuthenticated } = useAuth();

    return (
        <div>
            <div data-testid="loading">{loading ? 'Loading' : 'Not Loading'}</div>
            <div data-testid="error">{error || 'No Error'}</div>
            <div data-testid="authenticated">{isAuthenticated ? 'Authenticated' : 'Not Authenticated'}</div>
            <div data-testid="user-address">{user?.address || 'No Address'}</div>
            <div data-testid="user-roles">{user?.roles?.join(',') || 'No Roles'}</div>
            <button onClick={connectWallet} data-testid="connect-button">Connect</button>
            <button onClick={disconnectWallet} data-testid="disconnect-button">Disconnect</button>
        </div>
    );
};

const renderWithAuth = (component) => {
    return render(
        <AuthProvider>
            {component}
        </AuthProvider>
    );
};

describe('AuthContext', () => {
    beforeEach(() => {
        // Reset mocks
        jest.clearAllMocks();
        localStorage.clear();

        // Mock ethers
        ethers.BrowserProvider.mockImplementation(() => ({
            getSigner: jest.fn().mockResolvedValue({
                getAddress: jest.fn().mockResolvedValue('0x1234567890123456789012345678901234567890')
            })
        }));

        ethers.Contract.mockImplementation(() => ({
            hasRole: jest.fn().mockResolvedValue(false),
            ADMIN_ROLE: jest.fn().mockResolvedValue('0x0000000000000000000000000000000000000000000000000000000000000000'),
            ISSUER_ROLE: jest.fn().mockResolvedValue('0x0000000000000000000000000000000000000000000000000000000000000001'),
            VERIFIER_ROLE: jest.fn().mockResolvedValue('0x0000000000000000000000000000000000000000000000000000000000000002'),
            owner: jest.fn().mockResolvedValue('0x1234567890123456789012345678901234567890')
        }));
    });

    it('should initialize with no user', async () => {
        renderWithAuth(<TestComponent />);

        expect(screen.getByTestId('loading')).toHaveTextContent('Loading');
        expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated');
        expect(screen.getByTestId('user-address')).toHaveTextContent('No Address');
    });

    it('should handle wallet connection', async () => {
        const mockAccounts = ['0x1234567890123456789012345678901234567890'];
        window.ethereum.request.mockResolvedValue(mockAccounts);

        renderWithAuth(<TestComponent />);

        await waitFor(() => {
            expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
        });

        const connectButton = screen.getByTestId('connect-button');
        await userEvent.click(connectButton);

        await waitFor(() => {
            expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated');
            expect(screen.getByTestId('user-address')).toHaveTextContent('0x1234567890123456789012345678901234567890');
        });
    });

    it('should handle wallet disconnection', async () => {
        const mockAccounts = ['0x1234567890123456789012345678901234567890'];
        window.ethereum.request.mockResolvedValue(mockAccounts);

        renderWithAuth(<TestComponent />);

        // Connect wallet first
        await waitFor(() => {
            expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
        });

        const connectButton = screen.getByTestId('connect-button');
        await userEvent.click(connectButton);

        await waitFor(() => {
            expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated');
        });

        // Disconnect wallet
        const disconnectButton = screen.getByTestId('disconnect-button');
        await userEvent.click(disconnectButton);

        await waitFor(() => {
            expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated');
            expect(screen.getByTestId('user-address')).toHaveTextContent('No Address');
        });
    });

    it('should handle MetaMask not installed', async () => {
        // Remove ethereum from window
        delete window.ethereum;

        renderWithAuth(<TestComponent />);

        await waitFor(() => {
            expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
        });

        const connectButton = screen.getByTestId('connect-button');
        await userEvent.click(connectButton);

        await waitFor(() => {
            expect(screen.getByTestId('error')).toHaveTextContent('MetaMask is not installed');
        });
    });

    it('should restore user from localStorage', async () => {
        const mockUser = {
            address: '0x1234567890123456789012345678901234567890',
            roles: ['admin', 'issuer'],
            isAdmin: true,
            isIssuer: true,
            isVerifier: false,
            isOwner: true
        };

        localStorage.setItem('user', JSON.stringify(mockUser));

        const mockAccounts = ['0x1234567890123456789012345678901234567890'];
        window.ethereum.request.mockResolvedValue(mockAccounts);

        renderWithAuth(<TestComponent />);

        await waitFor(() => {
            expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated');
            expect(screen.getByTestId('user-address')).toHaveTextContent('0x1234567890123456789012345678901234567890');
            expect(screen.getByTestId('user-roles')).toHaveTextContent('admin,issuer');
        });
    });

    it('should handle account changes', async () => {
        const mockAccounts = ['0x1234567890123456789012345678901234567890'];
        window.ethereum.request.mockResolvedValue(mockAccounts);

        renderWithAuth(<TestComponent />);

        // Connect wallet
        await waitFor(() => {
            expect(screen.getByTestId('loading')).toHaveTextContent('Not Loading');
        });

        const connectButton = screen.getByTestId('connect-button');
        await userEvent.click(connectButton);

        await waitFor(() => {
            expect(screen.getByTestId('authenticated')).toHaveTextContent('Authenticated');
        });

        // Simulate account change (empty array = disconnected)
        act(() => {
            const accountsChangedHandler = window.ethereum.on.mock.calls.find(
                call => call[0] === 'accountsChanged'
            )?.[1];
            if (accountsChangedHandler) {
                accountsChangedHandler([]);
            }
        });

        await waitFor(() => {
            expect(screen.getByTestId('authenticated')).toHaveTextContent('Not Authenticated');
        });
    });

    it('should determine user roles correctly', async () => {
        const mockAccounts = ['0x1234567890123456789012345678901234567890'];
        window.ethereum.request.mockResolvedValue(mockAccounts);

        // Mock contract responses for different roles
        const mockContract = {
            hasRole: jest.fn()
                .mockResolvedValueOnce(true)  // isAdmin
                .mockResolvedValueOnce(true)  // isIssuer
                .mockResolvedValueOnce(false), // isVerifier
            ADMIN_ROLE: jest.fn().mockResolvedValue('0x0000000000000000000000000000000000000000000000000000000000000000'),
            ISSUER_ROLE: jest.fn().mockResolvedValue('0x0000000000000000000000000000000000000000000000000000000000000001'),
            VERIFIER_ROLE: jest.fn().mockResolvedValue('0x0000000000000000000000000000000000000000000000000000000000000002'),
            owner: jest.fn().mockResolvedValue('0x1234567890123456789012345678901234567890')
        };

        ethers.Contract.mockImplementation(() => mockContract);

        renderWithAuth(<TestComponent />);

        const connectButton = screen.getByTestId('connect-button');
        await userEvent.click(connectButton);

        await waitFor(() => {
            expect(screen.getByTestId('user-roles')).toHaveTextContent('admin,issuer');
        });
    });
});
