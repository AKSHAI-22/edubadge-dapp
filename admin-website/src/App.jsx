import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { Container, Typography, Button, Box, Card, CardContent, Alert, AppBar, Toolbar, Chip, TextField, Grid } from '@mui/material';
import { AdminPanelSettings, AccountBalanceWallet, Logout, PersonAdd, PersonRemove } from '@mui/icons-material';

const CONTRACT_ABI = [
  "function awardBadge(address to, string ipfsHash, string competitionName, string studentName, string achievement, string position) external",
  "function revokeBadge(uint256 tokenId) external",
  "function setIssuer(address issuer, bool status) external",
  "function tokenURI(uint256 tokenId) external view returns (string memory)",
  "function balanceOf(address owner) external view returns (uint256)",
  "function getBadgesOf(address owner) external view returns (uint256[])",
  "function getBadgeInfo(uint256 tokenId) external view returns ((address,uint256,string,string,string,string))",
  "function tokenOfOwnerByIndex(address owner, uint256 index) external view returns (uint256)",
  "function totalSupply() external view returns (uint256)",
  "function issuers(address) external view returns (bool)",
  "function owner() external view returns (address)",
  "event BadgeAwarded(address indexed to, uint256 indexed tokenId, string competitionName)",
  "event BadgeRevoked(address indexed from, uint256 indexed tokenId)",
  "event IssuerUpdated(address indexed issuer, bool status)"
];

const CONTRACT_ADDRESS = "0x1c19cEEfc65110D7bCA20D5ef0C42801436a255E";

function App() {
  const [hasProvider, setHasProvider] = useState(false);
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [issuerAddress, setIssuerAddress] = useState('');
  const [isAdding, setIsAdding] = useState(true);
  const [status, setStatus] = useState({ message: '', severity: 'info' });

  useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      setHasProvider(true);
      checkConnectedWallet();
    }
  }, []);

  useEffect(() => {
    if (account && hasProvider) {
      initializeContract();
    }
  }, [account, hasProvider]);

  const initializeContract = async () => {
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const eduBadgeContract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);
      setContract(eduBadgeContract);
      await checkUserRoles(eduBadgeContract);
    } catch (error) {
      console.error("Error initializing contract:", error);
    }
  };

  const checkUserRoles = async (contract) => {
    if (contract && account) {
      try {
        const owner = await contract.owner();
        setIsAdmin(owner.toLowerCase() === account.toLowerCase());
      } catch (error) {
        console.error("Error checking user roles:", error);
        setIsAdmin(false);
      }
    }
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
    } catch (error) {
      console.error("User rejected connection:", error);
    }
  };

  const disconnectWallet = () => {
    setAccount('');
    setContract(null);
    setIsAdmin(false);
  };

  const manageIssuer = async () => {
    if (!ethers.isAddress(issuerAddress)) {
      setStatus({ message: 'Invalid Ethereum address', severity: 'error' });
      return;
    }

    try {
      setStatus({ message: 'Processing transaction...', severity: 'info' });
      const tx = await contract.setIssuer(issuerAddress, isAdding);
      setStatus({ message: 'Transaction sent. Waiting for confirmation...', severity: 'info' });
      await tx.wait();
      setStatus({ 
        message: `Successfully ${isAdding ? 'added' : 'removed'} issuer ${issuerAddress.slice(0, 8)}...`, 
        severity: 'success' 
      });
      setIssuerAddress('');
    } catch (error) {
      console.error('Error managing issuer:', error);
      setStatus({ message: 'Transaction failed. Check console for details.', severity: 'error' });
    }
  };

  return (
    <div>
      <AppBar position="static">
        <Toolbar>
          <AdminPanelSettings sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            EduBadge Admin Portal
          </Typography>
          
          {account ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Chip 
                icon={<AccountBalanceWallet />}
                label={`${account.slice(0, 6)}...${account.slice(-4)}`}
                variant="outlined"
                sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
              />
              {isAdmin && (
                <Chip 
                  icon={<AdminPanelSettings />}
                  label="Admin"
                  color="secondary"
                  size="small"
                />
              )}
              <Button 
                color="inherit" 
                onClick={disconnectWallet}
                startIcon={<Logout />}
                size="small"
              >
                Disconnect
              </Button>
            </Box>
          ) : (
            <Button 
              color="inherit" 
              onClick={connectWallet}
              disabled={!hasProvider}
              startIcon={<AccountBalanceWallet />}
            >
              {hasProvider ? 'Connect Wallet' : 'Install MetaMask'}
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4 }}>
        {!hasProvider && (
          <Alert severity="warning" sx={{ mb: 3 }}>
            Please install MetaMask to use this portal!
          </Alert>
        )}

        {account && !isAdmin && (
          <Alert severity="error" sx={{ mb: 3 }}>
            Access denied. Only contract admin can access this portal.
          </Alert>
        )}

        {account && isAdmin && (
          <>
            <Typography variant="h4" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold' }}>
              Admin Dashboard
            </Typography>
            <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
              Manage issuers and platform settings
            </Typography>

            <Grid container spacing={4}>
              <Grid item xs={12} md={6}>
                <Card elevation={3}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      <AdminPanelSettings sx={{ mr: 1 }} />
                      Manage Issuers
                    </Typography>

                    <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2, mt: 2 }}>
                      <Button
                        variant={isAdding ? "contained" : "outlined"}
                        onClick={() => setIsAdding(true)}
                        startIcon={<PersonAdd />}
                      >
                        Add Issuer
                      </Button>
                      
                      <Button
                        variant={!isAdding ? "contained" : "outlined"}
                        color="error"
                        onClick={() => setIsAdding(false)}
                        startIcon={<PersonRemove />}
                      >
                        Remove Issuer
                      </Button>
                    </Box>

                    <TextField
                      fullWidth
                      label="Issuer Wallet Address"
                      value={issuerAddress}
                      onChange={(e) => setIssuerAddress(e.target.value)}
                      placeholder="0x..."
                      margin="normal"
                      size="small"
                    />

                    <Button
                      variant="contained"
                      onClick={manageIssuer}
                      disabled={!issuerAddress}
                      sx={{ mt: 2 }}
                    >
                      {isAdding ? 'Add Issuer' : 'Remove Issuer'}
                    </Button>

                    {status.message && (
                      <Alert severity={status.severity} sx={{ mt: 2 }}>
                        {status.message}
                      </Alert>
                    )}
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} md={6}>
                <Card sx={{ background: 'linear-gradient(135deg, #f3e5f5 0%, #e1bee7 100%)', height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Admin Guide
                    </Typography>
                    <Typography variant="body2" paragraph>
                      • <strong>Add Issuer</strong>: Grant badge issuance rights to an address
                    </Typography>
                    <Typography variant="body2" paragraph>
                      • <strong>Remove Issuer</strong>: Revoke badge issuance rights from an address
                    </Typography>
                    <Typography variant="body2" paragraph>
                      • Only authorized issuers can mint educational badges
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Note: Each transaction requires gas fees and will be recorded on the blockchain.
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </>
        )}
      </Container>
    </div>
  );
}

export default App;