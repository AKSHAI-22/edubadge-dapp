import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { Container, Typography, Button, Box, Card, CardContent, Alert, TextField, Grid, Chip, Divider } from '@mui/material';
import { Verified, Search, AccountBalance, Refresh, AccountBalanceWallet, Logout } from '@mui/icons-material';

const CONTRACT_ABI = [
  // Core ERC721 functions
  "function balanceOf(address owner) external view returns (uint256)",
  "function ownerOf(uint256 tokenId) external view returns (address)",
  "function tokenURI(uint256 tokenId) external view returns (string memory)",
  
  // Enhanced EduBadge functions
  "function getBadgesOf(address owner) external view returns (uint256[])",
  "function getBadgeInfo(uint256 tokenId) external view returns ((address issuedBy, uint256 issueDate, string competitionName, string studentName, string achievement, string position))",
  "function tokenOfOwnerByIndex(address owner, uint256 index) external view returns (uint256)",
  "function totalSupply() external view returns (uint256)",
  "function issuers(address) external view returns (bool)",
  
  // Events (for completeness)
  "event BadgeAwarded(address indexed to, uint256 indexed tokenId, string competitionName)",
  "event BadgeRevoked(address indexed from, uint256 indexed tokenId)",
  "event IssuerUpdated(address indexed issuer, bool status)"
];

const CONTRACT_ADDRESS = "0x1c19cEEfc65110D7bCA20D5ef0C42801436a255E";

function App() {
  const [walletAddress, setWalletAddress] = useState('');
  const [badges, setBadges] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [currentAccount, setCurrentAccount] = useState('');

  // Connect to MetaMask
  const connectWallet = async () => {
    try {
      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask is not installed');
      }

      const accounts = await window.ethereum.request({ 
        method: 'eth_requestAccounts' 
      });
      
      setCurrentAccount(accounts[0]);
      setIsConnected(true);
      setError('');
      
    } catch (error) {
      console.error("Error connecting wallet:", error);
      setError('Failed to connect wallet. Please make sure MetaMask is installed and unlocked.');
    }
  };

  // Disconnect wallet
  const disconnectWallet = () => {
    setCurrentAccount('');
    setIsConnected(false);
    setWalletAddress('');
    setBadges([]);
    setError('');
  };

  // Check if wallet is already connected
  const checkConnectedWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts.length > 0) {
          setCurrentAccount(accounts[0]);
          setIsConnected(true);
        }
      } catch (error) {
        console.error("Error checking connected wallet:", error);
      }
    }
  };

  // Verify badges using MetaMask's provider
  const verifyBadges = async () => {
    if (!ethers.isAddress(walletAddress)) {
      setError('Please enter a valid Ethereum address');
      return;
    }

    setLoading(true);
    setError('');
    setBadges([]);

    try {
      // Use MetaMask's provider
      if (typeof window.ethereum === 'undefined') {
        throw new Error('MetaMask is not installed');
      }

      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);

      // Check balance first
      const balance = await contract.balanceOf(walletAddress);
      const badgeCount = parseInt(balance.toString());
      
      if (badgeCount === 0) {
        setError('No badges found for this address.');
        setLoading(false);
        return;
      }

      // Get all badge IDs
      const badgeIds = await contract.getBadgesOf(walletAddress);
      
      // Get details for each badge
      const badgeData = [];
      for (let i = 0; i < badgeIds.length; i++) {
        const tokenId = badgeIds[i];
        const tokenIdNum = parseInt(tokenId.toString());
        
        const info = await contract.getBadgeInfo(tokenIdNum);
        const tokenURI = await contract.tokenURI(tokenIdNum);
        
        badgeData.push({
          id: tokenIdNum,
          issuedBy: info.issuedBy,
          issueDate: new Date(Number(info.issueDate) * 1000).toLocaleDateString(),
          competitionName: info.competitionName,
          studentName: info.studentName,
          achievement: info.achievement,
          position: info.position,
          tokenURI: tokenURI
        });
      }
      
      setBadges(badgeData);
    } catch (error) {
      console.error("Error fetching badges:", error);
      
      if (error.message.includes('user rejected')) {
        setError('Please approve the connection in MetaMask');
      } else if (error.message.includes('MetaMask is not installed')) {
        setError('MetaMask is required for verification. Please install it.');
      } else if (error.message.includes('getBadgesOf')) {
        setError('Error loading badges. The contract might not have any badges yet.');
      } else {
        setError('Failed to load badges. Please make sure you are connected to Sepolia network in MetaMask.');
      }
    } finally {
      setLoading(false);
    }
  };

  // Handle account changes
  useEffect(() => {
    if (typeof window.ethereum !== 'undefined') {
      window.ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length === 0) {
          // User disconnected from MetaMask
          disconnectWallet();
        } else {
          // User switched accounts
          setCurrentAccount(accounts[0]);
        }
      });
    }
  }, []);

  // Check for connected wallet on component mount
  useEffect(() => {
    checkConnectedWallet();
  }, []);

  return (
    <div>
      <Box sx={{ bgcolor: 'primary.main', color: 'white', py: 4 }}>
        <Container>
          <Typography variant="h3" gutterBottom sx={{ fontWeight: 'bold' }}>
            <Verified sx={{ fontSize: 40, mr: 2, verticalAlign: 'bottom' }} />
            EduBadge Verification Portal
          </Typography>
          <Typography variant="h6">
            Verify educational badges on the blockchain
          </Typography>
        </Container>
      </Box>

      <Container sx={{ mt: 4 }}>
        {/* Wallet Connection Section */}
        {!isConnected && (
          <Card elevation={2} sx={{ mb: 3, bgcolor: 'info.light' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <AccountBalanceWallet sx={{ fontSize: 40, mb: 2, color: 'info.dark' }} />
              <Typography variant="h6" gutterBottom>
                Connect Your Wallet
              </Typography>
              <Typography variant="body2" sx={{ mb: 2 }}>
                MetaMask is required to verify badges on the blockchain
              </Typography>
              <Button 
                variant="contained" 
                onClick={connectWallet}
                startIcon={<AccountBalanceWallet />}
              >
                Connect MetaMask
              </Button>
            </CardContent>
          </Card>
        )}

        {isConnected && (
          <Alert 
            severity="success" 
            sx={{ mb: 2 }}
            action={
              <Button 
                color="inherit" 
                size="small" 
                onClick={disconnectWallet}
                startIcon={<Logout />}
              >
                Disconnect
              </Button>
            }
          >
            ✅ Connected: {currentAccount.slice(0, 8)}...{currentAccount.slice(-6)}
          </Alert>
        )}

        <Card elevation={3}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              <Search sx={{ mr: 1, verticalAlign: 'bottom' }} />
              Verify Badges
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Enter a wallet address to view all educational badges associated with it
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', mb: 3 }}>
              <TextField
                fullWidth
                label="Wallet Address"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                placeholder="0x..."
                size="small"
                disabled={!isConnected}
              />
              <Button
                variant="contained"
                onClick={verifyBadges}
                disabled={loading || !walletAddress || !isConnected}
                startIcon={<Search />}
                sx={{ minWidth: 120 }}
              >
                {loading ? 'Searching...' : 'Verify'}
              </Button>
            </Box>

            {error && (
              <Alert 
                severity={error.includes('MetaMask') ? 'warning' : 'error'} 
                sx={{ mb: 3 }}
                action={
                  error.includes('MetaMask') && !isConnected && (
                    <Button 
                      color="inherit" 
                      size="small" 
                      onClick={connectWallet}
                      startIcon={<Refresh />}
                    >
                      Connect
                    </Button>
                  )
                }
              >
                {error}
              </Alert>
            )}
          </CardContent>
        </Card>

        {badges.length > 0 && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h5" gutterBottom>
              <AccountBalance sx={{ mr: 1, verticalAlign: 'bottom' }} />
              Badges Found: {badges.length}
            </Typography>
            <Typography variant="body2" color="text.secondary" paragraph>
              Wallet: {walletAddress}
            </Typography>

            <Grid container spacing={3}>
              {badges.map((badge, index) => (
                <Grid item xs={12} md={6} key={index}>
                  <Card elevation={2} sx={{ height: '100%', border: '2px solid', borderColor: 'primary.light' }}>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                        <Chip 
                          label={`Badge #${badge.id}`} 
                          color="primary" 
                          variant="outlined" 
                          size="small" 
                        />
                        <Typography variant="caption" color="text.secondary">
                          {badge.issueDate}
                        </Typography>
                      </Box>

                      <Typography variant="h6" gutterBottom color="primary">
                        {badge.competitionName}
                      </Typography>

                      <Typography variant="body1" gutterBottom>
                        <strong>Student:</strong> {badge.studentName}
                      </Typography>

                      <Typography variant="body2" paragraph>
                        <strong>Achievement:</strong> {badge.achievement || 'Not specified'}
                      </Typography>

                      {badge.position && (
                        <Chip 
                          label={badge.position} 
                          color="success" 
                          variant="filled"
                          size="small"
                          sx={{ mb: 2 }}
                        />
                      )}

                      <Divider sx={{ my: 2 }} />

                      <Typography variant="caption" display="block" color="text.secondary">
                        <strong>Issued by:</strong> {badge.issuedBy.slice(0, 8)}...{badge.issuedBy.slice(-6)}
                      </Typography>

                      {badge.tokenURI && (
                        <Typography variant="caption" display="block" color="text.secondary" sx={{ wordBreak: 'break-all' }}>
                          <strong>IPFS:</strong> {badge.tokenURI.length > 30 ? `${badge.tokenURI.substring(0, 30)}...` : badge.tokenURI}
                        </Typography>
                      )}

                      <Box sx={{ mt: 2 }}>
                        <Chip 
                          icon={<Verified />}
                          label="Verified on Blockchain"
                          color="success"
                          variant="outlined"
                          size="small"
                        />
                      </Box>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {badges.length === 0 && !loading && !error && walletAddress && (
          <Alert severity="info" sx={{ mt: 3 }}>
            No badges found for this address. The address may not have received any badges yet.
          </Alert>
        )}

        <Card sx={{ mt: 4, bgcolor: 'grey.50' }}>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              About Verification
            </Typography>
            <Typography variant="body2" paragraph>
              All badges are stored on the Ethereum blockchain as Soulbound Tokens (SBTs), which means they cannot be transferred or sold once issued.
            </Typography>
            <Typography variant="body2" paragraph>
              This verification system allows anyone to confirm the authenticity of educational achievements without needing to contact the issuing institution.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Powered by Ethereum Blockchain · Immutable · Transparent · Trustless
            </Typography>
          </CardContent>
        </Card>
      </Container>
    </div>
  );
}

export default App;