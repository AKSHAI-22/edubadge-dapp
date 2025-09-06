// // contracts/EnhancedEduBadge.sol
// // SPDX-License-Identifier: MIT
// pragma solidity ^0.8.28;

// import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
// import "@openzeppelin/contracts/access/Ownable.sol";

// contract EnhancedEduBadge is ERC721, Ownable {
//     uint256 private _nextTokenId;
    
//     mapping(address => bool) public issuers;
//     mapping(uint256 => string) private _tokenURIs;
//     mapping(uint256 => BadgeInfo) public badgeInfo;

//     struct BadgeInfo {
//         address issuedBy;
//         uint256 issueDate;
//         string competitionName;
//         string studentName;
//         string achievement;
//         string position;
//     }

//     event BadgeAwarded(address indexed to, uint256 indexed tokenId, string competitionName);
//     event BadgeRevoked(address indexed from, uint256 indexed tokenId);
//     event IssuerUpdated(address indexed issuer, bool status);

//     error SoulboundTokenNonTransferable();

//     constructor(address initialOwner) ERC721("EduBadge", "EDU") Ownable(initialOwner) {
//         issuers[initialOwner] = true;
//         issuers[msg.sender] = true;
//         emit IssuerUpdated(initialOwner, true);
//         emit IssuerUpdated(msg.sender, true);
//     }

//     modifier onlyIssuer() {
//         require(issuers[msg.sender], "EduBadge: caller is not an issuer");
//         _;
//     }

//     function _update(address to, uint256 tokenId, address auth) internal virtual override returns (address) {
//         address from = _ownerOf(tokenId);
        
//         if (from != address(0) && to != address(0)) {
//             revert SoulboundTokenNonTransferable();
//         }
//         return super._update(to, tokenId, auth);
//     }

//     function awardBadge(
//         address to,
//         string memory ipfsHash,
//         string memory competitionName,
//         string memory studentName,
//         string memory achievement,
//         string memory position
//     ) public onlyIssuer {
//         uint256 tokenId = _nextTokenId++;
        
//         _mint(to, tokenId);
//         _setTokenURI(tokenId, string(abi.encodePacked("ipfs://", ipfsHash)));
        
//         badgeInfo[tokenId] = BadgeInfo({
//             issuedBy: msg.sender,
//             issueDate: block.timestamp,
//             competitionName: competitionName,
//             studentName: studentName,
//             achievement: achievement,
//             position: position
//         });

//         emit BadgeAwarded(to, tokenId, competitionName);
//     }

//     function revokeBadge(uint256 tokenId) public onlyIssuer {
//         address owner = ownerOf(tokenId);
//         _update(address(0), tokenId, _msgSender());
//         emit BadgeRevoked(owner, tokenId);
//     }

//     function setIssuer(address issuer, bool status) public onlyOwner {
//         issuers[issuer] = status;
//         emit IssuerUpdated(issuer, status);
//     }

//     function tokenURI(uint256 tokenId) public view virtual override returns (string memory) {
//         _requireOwned(tokenId);
//         return _tokenURIs[tokenId];
//     }

//     function _setTokenURI(uint256 tokenId, string memory tokenURI_) internal virtual {
//         _requireOwned(tokenId);
//         _tokenURIs[tokenId] = tokenURI_;
//     }

//     function getBadgeInfo(uint256 tokenId) public view returns (BadgeInfo memory) {
//         _requireOwned(tokenId);
//         return badgeInfo[tokenId];
//     }

//     function getBadgesOf(address owner) public view returns (uint256[] memory) {
//         uint256 balance = balanceOf(owner);
//         uint256[] memory tokens = new uint256[](balance);
        
//         for (uint256 i = 0; i < balance; i++) {
//             tokens[i] = tokenOfOwnerByIndex(owner, i);
//         }
        
//         return tokens;
//     }

//     function tokenOfOwnerByIndex(address owner, uint256 index) public view returns (uint256) {
//         require(index < balanceOf(owner), "EduBadge: owner index out of bounds");
//         uint256 count;
//         for (uint256 i = 0; i < _nextTokenId; i++) {
//             if (_ownerOf(i) == owner) {
//                 if (count == index) return i;
//                 count++;
//             }
//         }
//         revert("EduBadge: token not found");
//     }

//     function totalSupply() public view returns (uint256) {
//         return _nextTokenId;
//     }
// }