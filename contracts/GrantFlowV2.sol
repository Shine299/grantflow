// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract GrantFlowV2 {
    uint256 public grantCount;

    struct Milestone {
    string description;
    uint256 amount;
    bool approved;
    bool released;
}

struct Grant {
    address creator;
    address recipient;
    uint256 totalAmount;
    uint256 releasedAmount;
    bool active;
    Milestone[] milestones;
    uint256 milestoneCount;
}

    mapping(uint256 => Grant) public grants;

    event GrantCreated(
        uint256 indexed grantId,
        address indexed creator,
        address indexed recipient,
        uint256 totalAmount
    );

    event MilestoneAdded(
    uint256 indexed grantId,
    uint256 indexed milestoneId,
    string description,
    uint256 amount
);

event MilestoneApproved(
    uint256 indexed grantId,
    uint256 indexed milestoneId
);

event MilestoneReleased(
    uint256 indexed grantId,
    uint256 indexed milestoneId,
    address indexed recipient,
    uint256 amount
);

    function createGrant(
    address recipient,
    uint256 totalAmount
    ) external payable {
    require(recipient != address(0), "Invalid recipient");
    require(totalAmount > 0, "Amount must be greater than zero");
    require(msg.value == totalAmount, "Incorrect ETH amount");

    uint256 grantId = grantCount;

    Grant storage grant = grants[grantId];

    grant.creator = msg.sender;
    grant.recipient = recipient;
    grant.totalAmount = totalAmount;
    grant.releasedAmount = 0;
    grant.active = true;

    emit GrantCreated(
        grantId,
        msg.sender,
        recipient,
        totalAmount
    );

    grantCount++;
    }

    function addMilestone(
    uint256 grantId,
    string calldata description,
    uint256 amount
) external {
    Grant storage grant = grants[grantId];

    require(msg.sender == grant.creator, "Not grant creator");
    require(grant.active, "Grant is not active");
    require(amount > 0, "Amount must be greater than zero");
    require(bytes(description).length > 0, "Description is required");

    uint256 allocatedAmount = 0;

    for (uint256 i = 0; i < grant.milestones.length; i++) {
        allocatedAmount += grant.milestones[i].amount;
    }

    require(
        allocatedAmount + amount <= grant.totalAmount,
        "Milestones exceed grant amount"
    );

    grant.milestones.push(
        Milestone({
            description: description,
            amount: amount,
            approved: false,
            released: false
        })
    );
    grant.milestoneCount++;
    uint256 milestoneId = grant.milestones.length - 1;

emit MilestoneAdded(
    grantId,
    milestoneId,
    description,
    amount
);
}

     function approveMilestone(
    uint256 grantId,
    uint256 milestoneId
) external {
    Grant storage grant = grants[grantId];

    require(msg.sender == grant.creator, "Not grant creator");
    require(grant.active, "Grant is not active");
    require(
        milestoneId < grant.milestones.length,
        "Invalid milestone"
    );

    Milestone storage milestone = grant.milestones[milestoneId];

    require(!milestone.approved, "Milestone already approved");
    require(!milestone.released, "Milestone already released");

    milestone.approved = true;

    emit MilestoneApproved(
    grantId,
    milestoneId
);
}
function releaseMilestone(
    uint256 grantId,
    uint256 milestoneId
) external {
    Grant storage grant = grants[grantId];

    require(msg.sender == grant.creator, "Not grant creator");
    require(grant.active, "Grant is not active");
    require(
        milestoneId < grant.milestones.length,
        "Invalid milestone"
    );

    Milestone storage milestone = grant.milestones[milestoneId];

    require(milestone.approved, "Milestone not approved");
    require(!milestone.released, "Milestone already released");
    require(
    address(this).balance >= milestone.amount,
    "Insufficient contract balance"
);

require(
    grant.releasedAmount + milestone.amount <= grant.totalAmount,
    "Release exceeds grant amount"
);

grant.releasedAmount += milestone.amount;

milestone.released = true;

    (bool success, ) = payable(grant.recipient).call{
        value: milestone.amount
    }("");

    require(success, "ETH transfer failed");
    emit MilestoneReleased(
    grantId,
    milestoneId,
    grant.recipient,
    milestone.amount
);
    
}
function getMilestone(
    uint256 grantId,
    uint256 milestoneId
)
    external
    view
    returns (
        string memory description,
        uint256 amount,
        bool approved,
        bool released
    )
{
    require(
        milestoneId < grants[grantId].milestones.length,
        "Invalid milestone"
    );

    Milestone storage milestone =
        grants[grantId].milestones[milestoneId];

    return (
        milestone.description,
        milestone.amount,
        milestone.approved,
        milestone.released
    );
}
}

