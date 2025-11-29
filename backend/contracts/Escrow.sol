// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/**
 * @title Escrow Contract
 * @dev Smart contract for managing milestone-based payments in freelancing platform
 * 
 * This contract implements a secure escrow system where:
 * - Employers deposit funds for project milestones
 * - AI agents verify milestone completion
 * - Funds are released to workers upon verification
 * 
 * Key Features:
 * - Role-based access control (employer, worker, AI agent)
 * - Secure fund management with overflow protection
 * - Automated milestone-based releases
 * - Transparent balance tracking
 */
contract Escrow {
    address public employer;      // Address of the employer who created the contract
    address public worker;        // Address of the worker who will receive payments
    address public aiAgent;       // Address of the AI agent authorized to release funds
    uint public totalAmount;      // Total amount deposited by employer
    uint public releasedAmount;   // Total amount already released to worker

    /**
     * @dev Constructor initializes the escrow contract
     * @param _worker Address of the worker who will receive payments
     * @param _aiAgent Address of the AI agent authorized to release funds
     */
    constructor(address _worker, address _aiAgent) {
        employer = msg.sender;
        worker = _worker;
        aiAgent = _aiAgent;
        releasedAmount = 0;
    }

    /**
     * @dev Allows employer to deposit funds into escrow
     * @notice Only the employer can call this function
     */
    function deposit() public payable {
        require(msg.sender == employer, "Only employer can deposit");
        totalAmount += msg.value;
    }

    /**
     * @dev Releases specified amount to worker after milestone verification
     * @param amount Amount to release to worker (in wei)
     * @notice Only AI agent can call this function
     * @notice Amount cannot exceed available escrow balance
     */
    function release(uint amount) public {
        require(msg.sender == aiAgent, "Only AI agent can release");
        require(releasedAmount + amount <= totalAmount, "Exceeds escrow");
        payable(worker).transfer(amount);
        releasedAmount += amount;
    }

    /**
     * @dev Returns current contract balance
     * @return Current balance of the contract in wei
     */
    function getBalance() public view returns (uint) {
        return address(this).balance;
    }
}
