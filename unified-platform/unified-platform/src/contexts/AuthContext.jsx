import React, { createContext, useContext, useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const queryClient = useQueryClient();

    // Check if wallet is connected
    const checkWalletConnection = async () => {
        if (typeof window.ethereum === 'undefined') {
            throw new Error('MetaMask is not installed');
        }

        try {
            const accounts = await window.ethereum.request({ method: 'eth_accounts' });
            return accounts.length > 0 ? accounts[0] : null;
        } catch (error) {
            console.error('Error checking wallet connection:', error);
            return null;
        }
    };

    // Get user role from contract
    const getUserRole = async (address) => {
        try {
            const provider = new ethers.BrowserProvider(window.ethereum);
            const contract = new ethers.Contract(
                process.env.REACT_APP_CONTRACT_ADDRESS || "0x1c19cEEfc65110D7bCA20D5ef0C42801436a255E",
                [
                    "function hasRole(bytes32 role, address account) external view returns (bool)",
                    "function DEFAULT_ADMIN_ROLE() external view returns (bytes32)",
                    "function ADMIN_ROLE() external view returns (bytes32)",
                    "function ISSUER_ROLE() external view returns (bytes32)",
                    "function VERIFIER_ROLE() external view returns (bytes32)",
                    "function owner() external view returns (address)"
                ],
                provider
            );

            const [isAdmin, isIssuer, isVerifier, isOwner] = await Promise.all([
                contract.hasRole(await contract.ADMIN_ROLE(), address),
                contract.hasRole(await contract.ISSUER_ROLE(), address),
                contract.hasRole(await contract.VERIFIER_ROLE(), address),
                contract.owner().then(owner => owner.toLowerCase() === address.toLowerCase())
            ]);

            const roles = [];
            if (isOwner || isAdmin) roles.push('admin');
            if (isIssuer) roles.push('issuer');
            if (isVerifier) roles.push('verifier');
            if (roles.length === 0) roles.push('learner');

            return {
                address,
                roles,
                isAdmin: isOwner || isAdmin,
                isIssuer: isIssuer,
                isVerifier: isVerifier,
                isOwner: isOwner
            };
        } catch (error) {
            console.error('Error getting user role:', error);
            return {
                address,
                roles: ['learner'],
                isAdmin: false,
                isIssuer: false,
                isVerifier: false,
                isOwner: false
            };
        }
    };

    // Connect wallet
    const connectWallet = async () => {
        try {
            setLoading(true);
            setError(null);

            if (typeof window.ethereum === 'undefined') {
                throw new Error('MetaMask is not installed. Please install MetaMask to continue.');
            }

            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            const address = accounts[0];

            if (!address) {
                throw new Error('No account selected');
            }

            const userData = await getUserRole(address);
            setUser(userData);

            // Store in localStorage
            localStorage.setItem('user', JSON.stringify(userData));

            toast.success('Wallet connected successfully');
            return userData;
        } catch (error) {
            console.error('Error connecting wallet:', error);
            setError(error.message);
            toast.error(error.message);
            throw error;
        } finally {
            setLoading(false);
        }
    };

    // Disconnect wallet
    const disconnectWallet = () => {
        setUser(null);
        localStorage.removeItem('user');
        queryClient.clear();
        toast.success('Wallet disconnected');
    };

    // Initialize auth state
    useEffect(() => {
        const initializeAuth = async () => {
            try {
                setLoading(true);

                // Check if user is already connected
                const savedUser = localStorage.getItem('user');
                if (savedUser) {
                    const userData = JSON.parse(savedUser);
                    const currentAddress = await checkWalletConnection();

                    if (currentAddress && currentAddress.toLowerCase() === userData.address.toLowerCase()) {
                        // Verify current role
                        const updatedUserData = await getUserRole(currentAddress);
                        setUser(updatedUserData);
                        localStorage.setItem('user', JSON.stringify(updatedUserData));
                    } else {
                        // Clear saved user if wallet changed
                        localStorage.removeItem('user');
                    }
                }
            } catch (error) {
                console.error('Error initializing auth:', error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        initializeAuth();

        // Listen for account changes
        if (window.ethereum) {
            const handleAccountsChanged = (accounts) => {
                if (accounts.length === 0) {
                    disconnectWallet();
                } else {
                    // Reconnect with new account
                    initializeAuth();
                }
            };

            window.ethereum.on('accountsChanged', handleAccountsChanged);

            return () => {
                window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
            };
        }
    }, []);

    // Refresh user data
    const refreshUser = async () => {
        if (user?.address) {
            try {
                const updatedUserData = await getUserRole(user.address);
                setUser(updatedUserData);
                localStorage.setItem('user', JSON.stringify(updatedUserData));
                return updatedUserData;
            } catch (error) {
                console.error('Error refreshing user:', error);
                toast.error('Failed to refresh user data');
            }
        }
    };

    const value = {
        user,
        loading,
        error,
        connectWallet,
        disconnectWallet,
        refreshUser,
        isAuthenticated: !!user,
        hasRole: (role) => user?.roles?.includes(role) || false,
        hasAnyRole: (roles) => roles.some(role => user?.roles?.includes(role)) || false
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
