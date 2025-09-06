import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { Container, Typography, Button, Box, Card, CardContent, Alert, AppBar, Toolbar, Chip, TextField, Grid, Divider } from '@mui/material';
import { Badge, AccountBalanceWallet, Logout, Send, Upload } from '@mui/icons-material';

const CONTRACT_ABI = [
  // Enhanced awardBadge function with 6 parameters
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
  const [isIssuer, setIsIssuer] = useState(false);
  const [studentAddress, setStudentAddress] = useState('');
  const [ipfsHash, setIpfsHash] = useState('');
  const [competitionName, setCompetitionName] = useState('');
  const [studentName, setStudentName] = useState('');
  const [achievement, setAchievement] = useState('');
  const [position, setPosition] = useState('');
  const [status, setStatus] = useState({ message: '', severity: 'info' });
  const [issuedBadges, setIssuedBadges] = useState([]);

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
        const issuerStatus = await contract.issuers(account);
        setIsIssuer(issuerStatus);
        if (issuerStatus) {
          loadIssuedBadges(contract);
        }
      } catch (error) {
        console.error("Error checking user roles:", error);
        setIsIssuer(false);
      }
    }
  };

  const loadIssuedBadges = async (contract) => {
    try {
      const badgeIds = await contract.getBadgesOf(account);
      const badges = [];
      
      for (const id of badgeIds) {
        const info = await contract.getBadgeInfo(id);
        badges.push({
          id: id.toString(),
          competitionName: info.competitionName,
          studentName: info.studentName,
          issueDate: new Date(Number(info.issueDate) * 1000).toLocaleDateString(),
          achievement: info.achievement
        });
      }
      
      setIssuedBadges(badges);
    } catch (error) {
      console.error("Error loading badges:", error);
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
    setIsIssuer(false);
    setIssuedBadges([]);
  };

  const awardBadge = async () => {
  try {
    setStatus({ message: 'Processing transaction...', severity: 'info' });
    
    // Call the ENHANCED version with 6 parameters
    const tx = await contract.awardBadge(
      studentAddress,
      ipfsHash,
      competitionName,
      studentName,
      achievement,
      position
    );
    
    setStatus({ message: 'Transaction sent. Waiting for confirmation...', severity: 'info' });
    await tx.wait();
    
    setStatus({ 
      message: `Badge successfully awarded to ${studentName}`, 
      severity: 'success' 
    });
    
    // Reset form
    setStudentAddress('');
    setIpfsHash('');
    setCompetitionName('');
    setStudentName('');
    setAchievement('');
    setPosition('');
    
  } catch (error) {
    console.error('Error awarding badge:', error);
    setStatus({ 
      message: 'Transaction failed. Check console for details.', 
      severity: 'error' 
    });
  }
};

  return (
    <div>
      <AppBar position="static">
        <Toolbar>
          <Badge sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            EduBadge Issuer Portal
          </Typography>
          
          {account ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Chip 
                icon={<AccountBalanceWallet />}
                label={`${account.slice(0, 6)}...${account.slice(-4)}`}
                variant="outlined"
                sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
              />
              {isIssuer && (
                <Chip 
                  icon={<Badge />}
                  label="Issuer"
                  color="primary"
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

        {account && !isIssuer && (
          <Alert severity="error" sx={{ mb: 3 }}>
            Access denied. Only authorized issuers can access this portal.
          </Alert>
        )}

        {account && isIssuer && (
          <>
            <Typography variant="h4" gutterBottom sx={{ color: 'primary.main', fontWeight: 'bold' }}>
              Issuer Dashboard
            </Typography>
            <Typography variant="body1" sx={{ mb: 4, color: 'text.secondary' }}>
              Award educational badges to students
            </Typography>

            <Grid container spacing={4}>
              <Grid item xs={12} md={6}>
                <Card elevation={3}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      <Send sx={{ mr: 1 }} />
                      Award New Badge
                    </Typography>

                    <TextField
                      fullWidth
                      label="Student Wallet Address"
                      value={studentAddress}
                      onChange={(e) => setStudentAddress(e.target.value)}
                      placeholder="0x..."
                      margin="normal"
                      size="small"
                    />

                    <TextField
                      fullWidth
                      label="IPFS Hash"
                      value={ipfsHash}
                      onChange={(e) => setIpfsHash(e.target.value)}
                      placeholder="Qm..."
                      margin="normal"
                      size="small"
                    />

                    <TextField
                      fullWidth
                      label="Competition Name *"
                      value={competitionName}
                      onChange={(e) => setCompetitionName(e.target.value)}
                      placeholder="Annual Science Fair"
                      margin="normal"
                      size="small"
                      required
                    />

                    <TextField
                      fullWidth
                      label="Student Name *"
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="John Doe"
                      margin="normal"
                      size="small"
                      required
                    />

                    <TextField
                      fullWidth
                      label="Achievement"
                      value={achievement}
                      onChange={(e) => setAchievement(e.target.value)}
                      placeholder="First Place in Robotics"
                      margin="normal"
                      size="small"
                      multiline
                      rows={2}
                    />

                    <TextField
                      fullWidth
                      label="Position/Rank"
                      value={position}
                      onChange={(e) => setPosition(e.target.value)}
                      placeholder="1st Place"
                      margin="normal"
                      size="small"
                    />

                    <Button
                      variant="contained"
                      onClick={awardBadge}
                      disabled={!studentAddress || !ipfsHash || !competitionName || !studentName}
                      startIcon={<Upload />}
                      sx={{ mt: 2 }}
                    >
                      Award Badge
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
                <Card sx={{ background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)', height: '100%' }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom>
                      Issuer Guide
                    </Typography>
                    <Typography variant="body2" paragraph>
                      • <strong>IPFS Hash</strong>: Upload badge metadata to IPFS first
                    </Typography>
                    <Typography variant="body2" paragraph>
                      • <strong>Competition Name</strong>: Name of the event/competition
                    </Typography>
                    <Typography variant="body2" paragraph>
                      • <strong>Student Details</strong>: Full name and achievement details
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Note: Each badge award requires gas fees and is permanent.
                    </Typography>

                    <Divider sx={{ my: 2 }} />

                    <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                      Recently Issued Badges
                    </Typography>
                    {issuedBadges.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        No badges issued yet
                      </Typography>
                    ) : (
                      <Box>
                        {issuedBadges.slice(0, 3).map((badge, index) => (
                          <Card key={index} sx={{ mb: 1, p: 1 }}>
                            <Typography variant="body2">
                              {badge.studentName} - {badge.competitionName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {badge.issueDate}
                            </Typography>
                          </Card>
                        ))}
                      </Box>
                    )}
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