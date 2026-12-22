// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract DocumentRegistry {
    struct Document {
        address registrant;
        uint256 registeredAt;
        uint256 number;
    }

    mapping(bytes32 => Document) private documents;
    uint256 private total;

    event DocumentRegistered(
        bytes32 indexed fileHash,
        address indexed registrant,
        uint256 registeredAt,
        uint256 number
    );

    function registerDocument(bytes32 fileHash) external {
        require(fileHash != bytes32(0), "Empty hash");
        require(documents[fileHash].number == 0, "Already registered");

        total++;
        documents[fileHash] = Document(msg.sender, block.timestamp, total);
        emit DocumentRegistered(fileHash, msg.sender, block.timestamp, total);
    }

    function getDocument(bytes32 fileHash) external view returns (Document memory) {
        return documents[fileHash];
    }

    function getDocumentsCount() external view returns (uint256) {
        return total;
    }
}
