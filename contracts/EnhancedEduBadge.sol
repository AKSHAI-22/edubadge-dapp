// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";

contract NCVETVocationalCertificate is ERC721, Ownable, AccessControl {
    uint256 private _nextTokenId;
    
    // Role definitions for NCVET ecosystem
    bytes32 public constant ISSUER_ROLE = keccak256("ISSUER_ROLE");
    bytes32 public constant VERIFIER_ROLE = keccak256("VERIFIER_ROLE");
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    
    mapping(uint256 => string) private _tokenURIs;
    mapping(uint256 => CertificateInfo) public certificateInfo;
    mapping(string => bool) public usedCertificateNumbers; // Prevent duplicate certificate numbers
    mapping(address => uint256[]) public certificatesByOwner;
    
    // NCVET specific certificate structure
    struct CertificateInfo {
        address issuedBy;
        uint256 issueDate;
        uint256 expiryDate; // For skill validity period
        string certificateNumber; // Unique NCVET certificate number
        string qualificationName; // NCVET qualification name
        string qualificationCode; // NCVET qualification code
        string learnerName;
        string learnerAadhaar; // Aadhaar for identity verification
        string learnerMobile;
        string learnerEmail;
        string trainingProvider; // Training institute name
        string trainingProviderCode; // NCVET provider code
        string skillSector; // Sector like IT, Healthcare, etc.
        string skillLevel; // Level 1-5 as per NSQF
        string assessmentDate;
        string assessmentScore;
        string assessmentGrade;
        string creditPoints; // NCRF credit points
        string digilockerId; // Integration with DigiLocker
        string skillIndiaDigitalId; // Integration with Skill India Digital
        bool isRevoked;
        string revocationReason;
        uint256 revocationDate;
    }

    // Events for NCVET certificate lifecycle
    event CertificateIssued(
        address indexed to, 
        uint256 indexed tokenId, 
        string certificateNumber,
        string qualificationName,
        string skillSector
    );
    event CertificateRevoked(
        address indexed from, 
        uint256 indexed tokenId, 
        string reason
    );
    event CertificateVerified(
        uint256 indexed tokenId, 
        address indexed verifier,
        bool isValid
    );
    event RoleGranted(address indexed account, bytes32 indexed role);
    event RoleRevoked(address indexed account, bytes32 indexed role);

    error SoulboundTokenNonTransferable();
    error CertificateNumberAlreadyExists();
    error CertificateNotFound();
    error CertificateAlreadyRevoked();
    error UnauthorizedAccess();
    error InvalidExpiryDate();

    constructor(address initialOwner) ERC721("NCVET Vocational Certificate", "NCVET") Ownable(initialOwner) {
        _grantRole(DEFAULT_ADMIN_ROLE, initialOwner);
        _grantRole(ADMIN_ROLE, initialOwner);
        _grantRole(ISSUER_ROLE, initialOwner);
        _grantRole(VERIFIER_ROLE, initialOwner);
        
        if (msg.sender != initialOwner) {
            _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
            _grantRole(ADMIN_ROLE, msg.sender);
            _grantRole(ISSUER_ROLE, msg.sender);
            _grantRole(VERIFIER_ROLE, msg.sender);
        }
    }

    // Modifiers for role-based access control
    modifier onlyIssuer() {
        if (!hasRole(ISSUER_ROLE, msg.sender)) {
            revert UnauthorizedAccess();
        }
        _;
    }

    modifier onlyVerifier() {
        if (!hasRole(VERIFIER_ROLE, msg.sender)) {
            revert UnauthorizedAccess();
        }
        _;
    }

    modifier onlyAdmin() {
        if (!hasRole(ADMIN_ROLE, msg.sender)) {
            revert UnauthorizedAccess();
        }
        _;
    }

    // Soulbound token implementation - certificates cannot be transferred
    function _update(address to, uint256 tokenId, address auth) internal virtual override returns (address) {
        address from = _ownerOf(tokenId);
        
        if (from != address(0) && to != address(0)) {
            revert SoulboundTokenNonTransferable();
        }
        return super._update(to, tokenId, auth);
    }

    // Check if token exists
    function _exists(uint256 tokenId) internal view returns (bool) {
        return _ownerOf(tokenId) != address(0);
    }

    // Issue NCVET vocational certificate
    function issueCertificate(
        address to,
        string memory ipfsHash,
        string memory certificateNumber,
        string memory qualificationName,
        string memory qualificationCode,
        string memory learnerName,
        string memory learnerAadhaar,
        string memory learnerMobile,
        string memory learnerEmail,
        string memory trainingProvider,
        string memory trainingProviderCode,
        string memory skillSector,
        string memory skillLevel,
        string memory assessmentDate,
        string memory assessmentScore,
        string memory assessmentGrade,
        string memory creditPoints,
        uint256 expiryDate,
        string memory digilockerId,
        string memory skillIndiaDigitalId
    ) public onlyIssuer {
        // Validate certificate number uniqueness
        if (usedCertificateNumbers[certificateNumber]) {
            revert CertificateNumberAlreadyExists();
        }
        
        // Validate expiry date
        if (expiryDate <= block.timestamp) {
            revert InvalidExpiryDate();
        }
        
        uint256 tokenId = _nextTokenId++;
        
        _mint(to, tokenId);
        _setTokenURI(tokenId, string(abi.encodePacked("ipfs://", ipfsHash)));
        
        // Mark certificate number as used
        usedCertificateNumbers[certificateNumber] = true;
        
        // Store certificate information
        certificateInfo[tokenId] = CertificateInfo({
            issuedBy: msg.sender,
            issueDate: block.timestamp,
            expiryDate: expiryDate,
            certificateNumber: certificateNumber,
            qualificationName: qualificationName,
            qualificationCode: qualificationCode,
            learnerName: learnerName,
            learnerAadhaar: learnerAadhaar,
            learnerMobile: learnerMobile,
            learnerEmail: learnerEmail,
            trainingProvider: trainingProvider,
            trainingProviderCode: trainingProviderCode,
            skillSector: skillSector,
            skillLevel: skillLevel,
            assessmentDate: assessmentDate,
            assessmentScore: assessmentScore,
            assessmentGrade: assessmentGrade,
            creditPoints: creditPoints,
            digilockerId: digilockerId,
            skillIndiaDigitalId: skillIndiaDigitalId,
            isRevoked: false,
            revocationReason: "",
            revocationDate: 0
        });
        
        // Track certificates by owner
        certificatesByOwner[to].push(tokenId);

        emit CertificateIssued(to, tokenId, certificateNumber, qualificationName, skillSector);
    }

    // Revoke certificate with reason
    function revokeCertificate(uint256 tokenId, string memory reason) public onlyIssuer {
        if (!_exists(tokenId)) {
            revert CertificateNotFound();
        }
        
        CertificateInfo storage cert = certificateInfo[tokenId];
        if (cert.isRevoked) {
            revert CertificateAlreadyRevoked();
        }
        
        cert.isRevoked = true;
        cert.revocationReason = reason;
        cert.revocationDate = block.timestamp;
        
        address owner = ownerOf(tokenId);
        _update(address(0), tokenId, _msgSender());
        
        emit CertificateRevoked(owner, tokenId, reason);
    }

    // Verify certificate validity
    function verifyCertificate(uint256 tokenId) public view returns (bool isValid, string memory reason) {
        if (!_exists(tokenId)) {
            return (false, "Certificate not found");
        }
        
        CertificateInfo memory cert = certificateInfo[tokenId];
        
        if (cert.isRevoked) {
            return (false, string(abi.encodePacked("Certificate revoked: ", cert.revocationReason)));
        }
        
        if (cert.expiryDate <= block.timestamp) {
            return (false, "Certificate has expired");
        }
        
        return (true, "Certificate is valid");
    }

    // Role management functions
    function grantIssuerRole(address account) public onlyAdmin {
        _grantRole(ISSUER_ROLE, account);
        emit RoleGranted(account, ISSUER_ROLE);
    }

    function revokeIssuerRole(address account) public onlyAdmin {
        _revokeRole(ISSUER_ROLE, account);
        emit RoleRevoked(account, ISSUER_ROLE);
    }

    function grantVerifierRole(address account) public onlyAdmin {
        _grantRole(VERIFIER_ROLE, account);
        emit RoleGranted(account, VERIFIER_ROLE);
    }

    function revokeVerifierRole(address account) public onlyAdmin {
        _revokeRole(VERIFIER_ROLE, account);
        emit RoleRevoked(account, VERIFIER_ROLE);
    }

    function tokenURI(uint256 tokenId) public view virtual override returns (string memory) {
        _requireOwned(tokenId);
        return _tokenURIs[tokenId];
    }

    function _setTokenURI(uint256 tokenId, string memory tokenURI_) internal virtual {
        _requireOwned(tokenId);
        _tokenURIs[tokenId] = tokenURI_;
    }

    // Get certificate information
    function getCertificateInfo(uint256 tokenId) public view returns (CertificateInfo memory) {
        _requireOwned(tokenId);
        return certificateInfo[tokenId];
    }

    // Get all certificates owned by an address
    function getCertificatesOf(address owner) public view returns (uint256[] memory) {
        return certificatesByOwner[owner];
    }

    // Get certificates by skill sector
    function getCertificatesBySector(string memory sector) public view returns (uint256[] memory) {
        uint256[] memory result = new uint256[](_nextTokenId);
        uint256 count = 0;
        
        for (uint256 i = 0; i < _nextTokenId; i++) {
            if (_exists(i)) {
                CertificateInfo memory cert = certificateInfo[i];
                if (keccak256(abi.encodePacked(cert.skillSector)) == keccak256(abi.encodePacked(sector))) {
                    result[count] = i;
                    count++;
                }
            }
        }
        
        // Resize array to actual count
        uint256[] memory finalResult = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            finalResult[i] = result[i];
        }
        
        return finalResult;
    }

    // Get certificates by training provider
    function getCertificatesByProvider(string memory providerCode) public view returns (uint256[] memory) {
        uint256[] memory result = new uint256[](_nextTokenId);
        uint256 count = 0;
        
        for (uint256 i = 0; i < _nextTokenId; i++) {
            if (_exists(i)) {
                CertificateInfo memory cert = certificateInfo[i];
                if (keccak256(abi.encodePacked(cert.trainingProviderCode)) == keccak256(abi.encodePacked(providerCode))) {
                    result[count] = i;
                    count++;
                }
            }
        }
        
        // Resize array to actual count
        uint256[] memory finalResult = new uint256[](count);
        for (uint256 i = 0; i < count; i++) {
            finalResult[i] = result[i];
        }
        
        return finalResult;
    }

    // Check if certificate number exists
    function isCertificateNumberUsed(string memory certificateNumber) public view returns (bool) {
        return usedCertificateNumbers[certificateNumber];
    }

    // Get certificate by certificate number
    function getCertificateByNumber(string memory certificateNumber) public view returns (uint256 tokenId, bool found) {
        for (uint256 i = 0; i < _nextTokenId; i++) {
            if (_exists(i)) {
                CertificateInfo memory cert = certificateInfo[i];
                if (keccak256(abi.encodePacked(cert.certificateNumber)) == keccak256(abi.encodePacked(certificateNumber))) {
                    return (i, true);
                }
            }
        }
        return (0, false);
    }

    // Bulk certificate issuance for efficiency
    function bulkIssueCertificates(
        address[] memory recipients,
        string[] memory ipfsHashes,
        string[] memory certificateNumbers,
        string[] memory qualificationNames,
        string[] memory qualificationCodes,
        string[] memory learnerNames,
        string[] memory learnerAadhaars,
        string[] memory learnerMobiles,
        string[] memory learnerEmails,
        string[] memory trainingProviders,
        string[] memory trainingProviderCodes,
        string[] memory skillSectors,
        string[] memory skillLevels,
        string[] memory assessmentDates,
        string[] memory assessmentScores,
        string[] memory assessmentGrades,
        string[] memory creditPoints,
        uint256[] memory expiryDates,
        string[] memory digilockerIds,
        string[] memory skillIndiaDigitalIds
    ) public onlyIssuer {
        require(recipients.length == certificateNumbers.length, "Array length mismatch");
        require(recipients.length <= 100, "Maximum 100 certificates per batch");
        
        for (uint256 i = 0; i < recipients.length; i++) {
            issueCertificate(
                recipients[i],
                ipfsHashes[i],
                certificateNumbers[i],
                qualificationNames[i],
                qualificationCodes[i],
                learnerNames[i],
                learnerAadhaars[i],
                learnerMobiles[i],
                learnerEmails[i],
                trainingProviders[i],
                trainingProviderCodes[i],
                skillSectors[i],
                skillLevels[i],
                assessmentDates[i],
                assessmentScores[i],
                assessmentGrades[i],
                creditPoints[i],
                expiryDates[i],
                digilockerIds[i],
                skillIndiaDigitalIds[i]
            );
        }
    }

    function totalSupply() public view returns (uint256) {
        return _nextTokenId;
    }

    // Support for AccessControl
    function supportsInterface(bytes4 interfaceId) public view virtual override(ERC721, AccessControl) returns (bool) {
        return super.supportsInterface(interfaceId);
    }
}
