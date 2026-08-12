// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract GrantFlow {
    uint256 public grantCount;

    struct Grant {
        address creator;
        address recipient;
        uint256 totalAmount;
        bool active;
    }

    mapping(uint256 => Grant) public grants;

    event GrantCreated(
        uint256 indexed grantId,
        address indexed creator,
        address indexed recipient,
        uint256 totalAmount
    );

    function createGrant(
        address recipient,
        uint256 totalAmount
    ) external payable {
        require(recipient != address(0), "Invalid recipient");
        require(totalAmount > 0, "Amount must be greater than zero");
        require(msg.value == totalAmount, "Incorrect ETH amount");

        grants[grantCount] = Grant({
            creator: msg.sender,
            recipient: recipient,
            totalAmount: totalAmount,
            active: true
        });

        emit GrantCreated(
            grantCount,
            msg.sender,
            recipient,
            totalAmount
        );

        grantCount++;
    }
}

