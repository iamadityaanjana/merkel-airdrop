// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import "@openzeppelin/contracts/utils/cryptography/MerkleProof.sol";

/**
 * @title MerkleAirdrop
 * @dev Gas-efficient airdrop contract using Merkle proofs for verification
 * @notice This contract allows users to claim ERC-20 tokens if they are part of the Merkle tree
 */
contract MerkleAirdrop is Ownable, ReentrancyGuard {
    // The ERC-20 token being distributed
    IERC20 public immutable token;
    
    // The Merkle root representing all eligible claims
    bytes32 public merkleRoot;
    
    // Tracks whether an address has already claimed
    mapping(address => bool) public hasClaimed;
    
    // Emergency pause mechanism
    bool public paused;
    
    // Events
    event Claimed(address indexed account, uint256 amount);
    event MerkleRootUpdated(bytes32 indexed newRoot);
    event Paused(bool isPaused);
    event TokensWithdrawn(address indexed owner, uint256 amount);
    
    // Errors
    error AlreadyClaimed();
    error InvalidProof();
    error ContractPaused();
    error TransferFailed();
    error ZeroAmount();
    error ZeroAddress();
    
    /**
     * @dev Constructor
     * @param _token Address of the ERC-20 token to distribute
     * @param _merkleRoot Initial Merkle root
     */
    constructor(
        address _token,
        bytes32 _merkleRoot
    ) Ownable(msg.sender) {
        if (_token == address(0)) revert ZeroAddress();
        token = IERC20(_token);
        merkleRoot = _merkleRoot;
    }
    
    /**
     * @dev Allows eligible users to claim their tokens
     * @param amount The amount of tokens to claim
     * @param merkleProof Array of hashes proving inclusion in the Merkle tree
     */
    function claim(
        uint256 amount,
        bytes32[] calldata merkleProof
    ) external nonReentrant {
        // Check if contract is paused
        if (paused) revert ContractPaused();
        
        // Check if amount is valid
        if (amount == 0) revert ZeroAmount();
        
        // Check if user has already claimed
        if (hasClaimed[msg.sender]) revert AlreadyClaimed();
        
        // Verify the Merkle proof
        bytes32 leaf = keccak256(
            bytes.concat(keccak256(abi.encode(msg.sender, amount)))
        );
        
        if (!MerkleProof.verify(merkleProof, merkleRoot, leaf)) {
            revert InvalidProof();
        }
        
        // Mark as claimed (Checks-Effects-Interactions pattern)
        hasClaimed[msg.sender] = true;
        
        // Transfer tokens
        bool success = token.transfer(msg.sender, amount);
        if (!success) revert TransferFailed();
        
        // Emit event
        emit Claimed(msg.sender, amount);
    }
    
    /**
     * @dev Allows the owner to update the Merkle root for new airdrop rounds
     * @param _merkleRoot New Merkle root
     */
    function setMerkleRoot(bytes32 _merkleRoot) external onlyOwner {
        merkleRoot = _merkleRoot;
        emit MerkleRootUpdated(_merkleRoot);
    }
    
    /**
     * @dev Allows the owner to withdraw unclaimed tokens
     * @param amount Amount of tokens to withdraw
     */
    function withdrawTokens(uint256 amount) external onlyOwner {
        if (amount == 0) revert ZeroAmount();
        
        bool success = token.transfer(owner(), amount);
        if (!success) revert TransferFailed();
        
        emit TokensWithdrawn(owner(), amount);
    }
    
    /**
     * @dev Emergency pause function
     */
    function pause() external onlyOwner {
        paused = true;
        emit Paused(true);
    }
    
    /**
     * @dev Unpause the contract
     */
    function unpause() external onlyOwner {
        paused = false;
        emit Paused(false);
    }
    
    /**
     * @dev Returns the contract's token balance
     */
    function getContractBalance() external view returns (uint256) {
        return token.balanceOf(address(this));
    }
    
    /**
     * @dev Verify a proof without claiming (useful for frontend)
     * @param account Address to verify
     * @param amount Amount to verify
     * @param merkleProof Proof to verify
     */
    function verifyProof(
        address account,
        uint256 amount,
        bytes32[] calldata merkleProof
    ) external view returns (bool) {
        bytes32 leaf = keccak256(
            bytes.concat(keccak256(abi.encode(account, amount)))
        );
        return MerkleProof.verify(merkleProof, merkleRoot, leaf);
    }
}
