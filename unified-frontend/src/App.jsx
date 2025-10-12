import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { Container, Typography, Button, Box, Card, CardContent, Alert, AppBar, Toolbar, Tabs, Tab, Chip } from '@mui/material';
import { AccountBalanceWallet, School, AdminPanelSettings, Dashboard, Verified } from '@mui/icons-material';
function App() {
  const [account, setAccount] = useState('');
  const [contract, setContract] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  const [userRole, setUserRole] = useState('student');

  // Wallet connection
  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      try {
        const accounts = await window.ethereum.request({ 
          method: 'eth_requestAccounts' 
        });
        setAccount(accounts[0]);
        initializeContract();
      } catch (error) {
        console.error("Connection failed:", error);
      }
    } else {
      alert('Please install MetaMask!');
    }
  };

  // Initialize contract (placeholder)
  const initializeContract = async () => {
    // We'll add real contract connection later
    console.log("Contract initialization placeholder");
  };

  // Role-based content components
  const StudentPortal = () => (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          🎓 Student Dashboard
        </Typography>
        <Typography color="textSecondary">
          {account ? 'View your educational certificates here.' : 'Connect your wallet to see your badges.'}
        </Typography>
        {account && (
          <Button variant="contained" sx={{ mt: 2 }}>
            View My Certificates
          </Button>
        )}
      </CardContent>
    </Card>
  );

  const AdminPortal = () => (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          🏛️ Admin Portal
        </Typography>
        <Typography color="textSecondary">
          Manage issuers and system settings.
        </Typography>
        {userRole === 'admin' ? (
          <Button variant="contained" sx={{ mt: 2 }}>
            Manage Issuers
          </Button>
        ) : (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Admin access required
          </Alert>
        )}
      </CardContent>
    </Card>
  );

  const IssuerPortal = () => (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          📜 Issuer Portal
        </Typography>
        <Typography color="textSecondary">
          Issue certificates to students.
        </Typography>
        {userRole === 'issuer' || userRole === 'admin' ? (
          <Button variant="contained" sx={{ mt: 2 }}>
            Issue Certificate
          </Button>
        ) : (
          <Alert severity="info" sx={{ mt: 2 }}>
            Issuer access required
          </Alert>
        )}
      </CardContent>
    </Card>
  );

  const VerificationPortal = () => (
    <Card>
      <CardContent>
        <Typography variant="h5" gutterBottom>
          🔍 Verification Portal
        </Typography>
        <Typography color="textSecondary">
          Verify certificate authenticity.
        </Typography>
        <Button variant="contained" sx={{ mt: 2 }}>
          Verify Certificate
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div>
      <AppBar position="static">
        <Toolbar>
          <School sx={{ mr: 2 }} />
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            EduBadge Platform
          </Typography>
          
          {account ? (
            <Chip 
              icon={<AccountBalanceWallet />}
              label={`${account.slice(0, 6)}...${account.slice(-4)}`}
              variant="outlined"
              sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }}
            />
          ) : (
            <Button color="inherit" onClick={connectWallet}>
              Connect Wallet
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Container sx={{ mt: 4 }}>
        {!account && (
          <Alert severity="info" sx={{ mb: 3 }}>
            Connect your wallet to access all features
          </Alert>
        )}

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={activeTab} onChange={(e, newVal) => setActiveTab(newVal)}>
            <Tab icon={<Dashboard />} label="Student" />
            <Tab icon={<AdminPanelSettings />} label="Admin" />
            <Tab icon={<School />} label="Issuer" />
            <Tab icon={<Verified />} label="Verify" />
          </Tabs>
        </Box>

        {/* Role-based Content */}
        {activeTab === 0 && <StudentPortal />}
        {activeTab === 1 && <AdminPortal />}
        {activeTab === 2 && <IssuerPortal />}
        {activeTab === 3 && <VerificationPortal />}
      </Container>
    </div>
  );
}

export default App;