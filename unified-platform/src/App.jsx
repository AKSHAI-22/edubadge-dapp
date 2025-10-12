import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress, Alert } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useQuery } from 'react-query';

// Contexts
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Components
import Layout from './components/Layout/Layout';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import RoleGuard from './components/Auth/RoleGuard';

// Pages
import LoginPage from './pages/Auth/LoginPage';
import DashboardPage from './pages/Dashboard/DashboardPage';
import AdminPage from './pages/Admin/AdminPage';
import IssuerPage from './pages/Issuer/IssuerPage';
import VerificationPage from './pages/Verification/VerificationPage';
import LearnerPage from './pages/Learner/LearnerPage';
import BatchIssuancePage from './pages/Batch/BatchIssuancePage';
import AnalyticsPage from './pages/Analytics/AnalyticsPage';
import SettingsPage from './pages/Settings/SettingsPage';
import NotFoundPage from './pages/NotFound/NotFoundPage';

// Services
import { checkWalletConnection, getContract } from './services/blockchain';

// App component with authentication
function AppContent() {
    const { user, loading, error } = useAuth();
    const { t } = useTranslation();

    // Check blockchain connection
    const { data: blockchainStatus, isLoading: blockchainLoading } = useQuery(
        'blockchain-status',
        async () => {
            try {
                const isConnected = await checkWalletConnection();
                if (isConnected) {
                    const contract = await getContract();
                    return { connected: true, contract };
                }
                return { connected: false, contract: null };
            } catch (error) {
                console.error('Blockchain connection error:', error);
                return { connected: false, contract: null, error: error.message };
            }
        },
        {
            retry: 1,
            refetchInterval: 30000, // Check every 30 seconds
        }
    );

    if (loading || blockchainLoading) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="100vh"
                flexDirection="column"
                gap={2}
            >
                <CircularProgress size={60} />
                <Box>{t('loading')}...</Box>
            </Box>
        );
    }

    if (error) {
        return (
            <Box p={3}>
                <Alert severity="error" sx={{ mb: 2 }}>
                    {t('error.initialization')}: {error}
                </Alert>
            </Box>
        );
    }

    if (!blockchainStatus?.connected) {
        return (
            <Box p={3}>
                <Alert severity="warning" sx={{ mb: 2 }}>
                    {t('warning.blockchainConnection')}
                </Alert>
                <LoginPage />
            </Box>
        );
    }

    return (
        <Layout>
            <Routes>
                {/* Public routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/verify" element={<VerificationPage />} />
                <Route path="/verify/:certificateNumber" element={<VerificationPage />} />

                {/* Protected routes */}
                <Route
                    path="/"
                    element={
                        <ProtectedRoute>
                            <DashboardPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/admin"
                    element={
                        <ProtectedRoute>
                            <RoleGuard allowedRoles={['admin']}>
                                <AdminPage />
                            </RoleGuard>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/issuer"
                    element={
                        <ProtectedRoute>
                            <RoleGuard allowedRoles={['admin', 'issuer']}>
                                <IssuerPage />
                            </RoleGuard>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/learner"
                    element={
                        <ProtectedRoute>
                            <LearnerPage />
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/batch"
                    element={
                        <ProtectedRoute>
                            <RoleGuard allowedRoles={['admin', 'issuer']}>
                                <BatchIssuancePage />
                            </RoleGuard>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/analytics"
                    element={
                        <ProtectedRoute>
                            <RoleGuard allowedRoles={['admin']}>
                                <AnalyticsPage />
                            </RoleGuard>
                        </ProtectedRoute>
                    }
                />

                <Route
                    path="/settings"
                    element={
                        <ProtectedRoute>
                            <SettingsPage />
                        </ProtectedRoute>
                    }
                />

                {/* Catch all route */}
                <Route path="*" element={<NotFoundPage />} />
            </Routes>
        </Layout>
    );
}

// Main App component
function App() {
    return (
        <AuthProvider>
            <ThemeProvider>
                <AppContent />
            </ThemeProvider>
        </AuthProvider>
    );
}

export default App;
