import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    Container,
    Typography,
    Button,
    Box,
    Card,
    CardContent,
    Alert,
    AppBar,
    Toolbar,
    Chip,
    Grid,
    IconButton,
    Menu,
    MenuItem,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Switch,
    FormControlLabel,
    CircularProgress,
    Snackbar
} from '@mui/material';
import {
    School,
    AccountBalanceWallet,
    Logout,
    Language,
    Share,
    Download,
    Print,
    QrCode,
    Verified,
    Accessibility,
    Contrast,
    TextIncrease,
    Visibility
} from '@mui/icons-material';
import QRCode from 'react-qr-code';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

function App() {
    const { t, i18n } = useTranslation();
    const [hasProvider, setHasProvider] = useState(false);
    const [account, setAccount] = useState('');
    const [certificates, setCertificates] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // UI State
    const [languageMenuAnchor, setLanguageMenuAnchor] = useState(null);
    const [accessibilityMenuAnchor, setAccessibilityMenuAnchor] = useState(null);
    const [selectedCertificate, setSelectedCertificate] = useState(null);
    const [shareDialogOpen, setShareDialogOpen] = useState(false);
    const [qrDialogOpen, setQrDialogOpen] = useState(false);

    // Accessibility settings
    const [highContrast, setHighContrast] = useState(false);
    const [largeText, setLargeText] = useState(false);

    useEffect(() => {
        if (typeof window.ethereum !== 'undefined') {
            setHasProvider(true);
            checkConnectedWallet();
        }

        // Load accessibility settings from localStorage
        const savedHighContrast = localStorage.getItem('highContrast') === 'true';
        const savedLargeText = localStorage.getItem('largeText') === 'true';
        setHighContrast(savedHighContrast);
        setLargeText(savedLargeText);

        // Load sample certificates for demo
        loadSampleCertificates();
    }, []);

    const loadSampleCertificates = () => {
        // Sample certificates for demo purposes
        const sampleCertificates = [
            {
                id: '1',
                certificateNumber: 'NCVET-IT-L4-24-000001',
                qualificationName: 'Data Analytics',
                qualificationCode: 'IT_DA_L4',
                learnerName: 'John Doe',
                learnerAadhaar: '123456789012',
                learnerMobile: '9876543210',
                learnerEmail: 'john@example.com',
                trainingProvider: 'ABC Institute',
                trainingProviderCode: 'ABC001',
                skillSector: 'IT',
                skillLevel: 'Level 4',
                assessmentDate: '2024-01-15',
                assessmentScore: '85',
                assessmentGrade: 'A',
                creditPoints: '40',
                issueDate: Math.floor(Date.now() / 1000) - 86400, // 1 day ago
                expiryDate: Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60, // 1 year from now
                isRevoked: false,
                isValid: true,
                verificationReason: 'Valid certificate'
            },
            {
                id: '2',
                certificateNumber: 'NCVET-HEALTHCARE-L3-24-000002',
                qualificationName: 'Nursing Assistant',
                qualificationCode: 'HC_NA_L3',
                learnerName: 'Jane Smith',
                learnerAadhaar: '987654321098',
                learnerMobile: '8765432109',
                learnerEmail: 'jane@example.com',
                trainingProvider: 'XYZ Medical College',
                trainingProviderCode: 'XYZ002',
                skillSector: 'Healthcare',
                skillLevel: 'Level 3',
                assessmentDate: '2024-01-20',
                assessmentScore: '92',
                assessmentGrade: 'A+',
                creditPoints: '35',
                issueDate: Math.floor(Date.now() / 1000) - 172800, // 2 days ago
                expiryDate: Math.floor(Date.now() / 1000) + 365 * 24 * 60 * 60, // 1 year from now
                isRevoked: false,
                isValid: true,
                verificationReason: 'Valid certificate'
            }
        ];
        setCertificates(sampleCertificates);
    };

    const checkConnectedWallet = async () => {
        if (typeof window.ethereum !== 'undefined') {
            try {
                const accounts = await window.ethereum.request({ method: 'eth_accounts' });
                if (accounts.length > 0) {
                    setAccount(accounts[0]);
                }
            } catch (error) {
                console.error("Error checking connected wallet:", error);
            }
        }
    };

    const connectWallet = async () => {
        try {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            setAccount(accounts[0]);
            setSuccess("Wallet connected successfully");
        } catch (error) {
            console.error("User rejected connection:", error);
            setError("Failed to connect wallet");
        }
    };

    const disconnectWallet = () => {
        setAccount('');
        setCertificates([]);
    };

    const handleLanguageChange = (language) => {
        i18n.changeLanguage(language);
        setLanguageMenuAnchor(null);
    };

    const handleAccessibilityChange = (setting, value) => {
        if (setting === 'highContrast') {
            setHighContrast(value);
            localStorage.setItem('highContrast', value.toString());
        } else if (setting === 'largeText') {
            setLargeText(value);
            localStorage.setItem('largeText', value.toString());
        }
        setAccessibilityMenuAnchor(null);
    };

    const downloadCertificate = async (certificate) => {
        try {
            const element = document.getElementById(`certificate-${certificate.id}`);
            if (element) {
                const canvas = await html2canvas(element, {
                    scale: 2,
                    useCORS: true,
                    backgroundColor: '#ffffff'
                });

                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('landscape', 'mm', 'a4');
                const imgWidth = 297;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;

                pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
                pdf.save(`NCVET_Certificate_${certificate.certificateNumber}.pdf`);

                setSuccess("Certificate downloaded successfully");
            } else {
                setError("Certificate element not found");
            }
        } catch (error) {
            console.error("Error downloading certificate:", error);
            setError("Failed to download certificate");
        }
    };

    const shareCertificate = (certificate) => {
        setSelectedCertificate(certificate);
        setShareDialogOpen(true);
    };

    const copyShareLink = () => {
        const link = `${window.location.origin}/verify?cert=${selectedCertificate.certificateNumber}`;
        navigator.clipboard.writeText(link);
        setSuccess("Share link copied to clipboard");
        setShareDialogOpen(false);
    };

    const getCertificateStatus = (certificate) => {
        if (certificate.isRevoked) return { status: 'revoked', color: 'error' };
        if (certificate.expiryDate <= Math.floor(Date.now() / 1000)) return { status: 'expired', color: 'warning' };
        return { status: 'valid', color: 'success' };
    };

    const formatDate = (timestamp) => {
        return new Date(Number(timestamp) * 1000).toLocaleDateString();
    };

    return (
        <div className={highContrast ? 'high-contrast' : ''} style={{ fontSize: largeText ? '18px' : '16px' }}>
            <AppBar position="static" sx={{ bgcolor: 'primary.main' }}>
                <Toolbar>
                    <School sx={{ mr: 2 }} />
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        NCVET Learner Portal
                    </Typography>

                    <IconButton
                        color="inherit"
                        onClick={(e) => setLanguageMenuAnchor(e.currentTarget)}
                        aria-label="Change language"
                    >
                        <Language />
                    </IconButton>

                    <IconButton
                        color="inherit"
                        onClick={(e) => setAccessibilityMenuAnchor(e.currentTarget)}
                        aria-label="Accessibility settings"
                    >
                        <Accessibility />
                    </IconButton>

                    {account ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Chip
                                icon={<AccountBalanceWallet />}
                                label={`${account.slice(0, 6)}...${account.slice(-4)}`}
                                variant="outlined"
                                sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
                            />
                            <Button
                                color="inherit"
                                onClick={disconnectWallet}
                                startIcon={<Logout />}
                                size="small"
                            >
                                {t('disconnect')}
                            </Button>
                        </Box>
                    ) : (
                        <Button
                            color="inherit"
                            onClick={connectWallet}
                            disabled={!hasProvider}
                            startIcon={<AccountBalanceWallet />}
                        >
                            {hasProvider ? t('connectWallet') : 'Install MetaMask'}
                        </Button>
                    )}
                </Toolbar>
            </AppBar>

            <Container sx={{ mt: 4, mb: 4 }}>
                {!hasProvider && (
                    <Alert severity="warning" sx={{ mb: 3 }}>
                        Please install MetaMask to use this portal! For demo purposes, you can view sample certificates below.
                    </Alert>
                )}

                <Typography variant="h4" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold' }}>
                    {t('welcome')}
                </Typography>
                <Typography variant="h6" sx={{ mb: 4, color: 'text.secondary' }}>
                    {t('subtitle')}
                </Typography>

                {loading ? (
                    <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}>
                        <CircularProgress />
                        <Typography sx={{ ml: 2 }}>{t('loading')}</Typography>
                    </Box>
                ) : certificates.length === 0 ? (
                    <Alert severity="info" sx={{ mt: 3 }}>
                        {t('noCertificates')}
                    </Alert>
                ) : (
                    <Grid container spacing={3}>
                        {certificates.map((certificate) => {
                            const status = getCertificateStatus(certificate);
                            return (
                                <Grid item xs={12} md={6} lg={4} key={certificate.id}>
                                    <Card
                                        elevation={3}
                                        sx={{
                                            height: '100%',
                                            border: '2px solid',
                                            borderColor: status.color === 'success' ? 'success.main' :
                                                status.color === 'warning' ? 'warning.main' : 'error.main'
                                        }}
                                    >
                                        <CardContent>
                                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                                                <Chip
                                                    label={t(status.status)}
                                                    color={status.color}
                                                    variant="filled"
                                                    size="small"
                                                />
                                                <Typography variant="caption" color="text.secondary">
                                                    {formatDate(certificate.issueDate)}
                                                </Typography>
                                            </Box>

                                            <Typography variant="h6" gutterBottom color="primary">
                                                {certificate.qualificationName}
                                            </Typography>

                                            <Typography variant="body2" paragraph>
                                                <strong>{t('skillSector')}:</strong> {certificate.skillSector}
                                            </Typography>

                                            <Typography variant="body2" paragraph>
                                                <strong>{t('skillLevel')}:</strong> {certificate.skillLevel}
                                            </Typography>

                                            <Typography variant="body2" paragraph>
                                                <strong>{t('assessmentGrade')}:</strong> {certificate.assessmentGrade}
                                            </Typography>

                                            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                                                <Button
                                                    size="small"
                                                    startIcon={<Share />}
                                                    onClick={() => shareCertificate(certificate)}
                                                >
                                                    {t('share')}
                                                </Button>
                                                <Button
                                                    size="small"
                                                    startIcon={<Download />}
                                                    onClick={() => downloadCertificate(certificate)}
                                                >
                                                    {t('download')}
                                                </Button>
                                                <Button
                                                    size="small"
                                                    startIcon={<QrCode />}
                                                    onClick={() => {
                                                        setSelectedCertificate(certificate);
                                                        setQrDialogOpen(true);
                                                    }}
                                                >
                                                    QR
                                                </Button>
                                            </Box>

                                            <Box sx={{ mt: 2 }}>
                                                <Chip
                                                    icon={<Verified />}
                                                    label={t('blockchainVerified')}
                                                    color="success"
                                                    variant="outlined"
                                                    size="small"
                                                />
                                            </Box>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            );
                        })}
                    </Grid>
                )}
            </Container>

            {/* Language Menu */}
            <Menu
                anchorEl={languageMenuAnchor}
                open={Boolean(languageMenuAnchor)}
                onClose={() => setLanguageMenuAnchor(null)}
            >
                <MenuItem onClick={() => handleLanguageChange('en')}>
                    {t('english')}
                </MenuItem>
                <MenuItem onClick={() => handleLanguageChange('hi')}>
                    {t('hindi')}
                </MenuItem>
                <MenuItem onClick={() => handleLanguageChange('ta')}>
                    {t('tamil')}
                </MenuItem>
                <MenuItem onClick={() => handleLanguageChange('te')}>
                    {t('telugu')}
                </MenuItem>
                <MenuItem onClick={() => handleLanguageChange('bn')}>
                    {t('bengali')}
                </MenuItem>
            </Menu>

            {/* Accessibility Menu */}
            <Menu
                anchorEl={accessibilityMenuAnchor}
                open={Boolean(accessibilityMenuAnchor)}
                onClose={() => setAccessibilityMenuAnchor(null)}
            >
                <MenuItem>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={highContrast}
                                onChange={(e) => handleAccessibilityChange('highContrast', e.target.checked)}
                            />
                        }
                        label={t('highContrast')}
                    />
                </MenuItem>
                <MenuItem>
                    <FormControlLabel
                        control={
                            <Switch
                                checked={largeText}
                                onChange={(e) => handleAccessibilityChange('largeText', e.target.checked)}
                            />
                        }
                        label={t('largeText')}
                    />
                </MenuItem>
            </Menu>

            {/* Share Dialog */}
            <Dialog open={shareDialogOpen} onClose={() => setShareDialogOpen(false)}>
                <DialogTitle>{t('shareCertificate')}</DialogTitle>
                <DialogContent>
                    <Typography variant="body2" paragraph>
                        Share this certificate with employers or institutions for verification.
                    </Typography>
                    <TextField
                        fullWidth
                        label="Share Link"
                        value={selectedCertificate ? `${window.location.origin}/verify?cert=${selectedCertificate.certificateNumber}` : ''}
                        InputProps={{ readOnly: true }}
                        margin="normal"
                    />
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setShareDialogOpen(false)}>Cancel</Button>
                    <Button onClick={copyShareLink} variant="contained">
                        {t('copyLink')}
                    </Button>
                </DialogActions>
            </Dialog>

            {/* QR Code Dialog */}
            <Dialog open={qrDialogOpen} onClose={() => setQrDialogOpen(false)}>
                <DialogTitle>{t('qrCode')}</DialogTitle>
                <DialogContent sx={{ textAlign: 'center' }}>
                    {selectedCertificate && (
                        <QRCode
                            value={`${window.location.origin}/verify?cert=${selectedCertificate.certificateNumber}`}
                            size={200}
                        />
                    )}
                    <Typography variant="body2" sx={{ mt: 2 }}>
                        Scan to verify certificate
                    </Typography>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setQrDialogOpen(false)}>Close</Button>
                </DialogActions>
            </Dialog>

            {/* Snackbar for notifications */}
            <Snackbar
                open={Boolean(error)}
                autoHideDuration={6000}
                onClose={() => setError('')}
                message={error}
            />
            <Snackbar
                open={Boolean(success)}
                autoHideDuration={6000}
                onClose={() => setSuccess('')}
                message={success}
            />
        </div>
    );
}

export default App;
