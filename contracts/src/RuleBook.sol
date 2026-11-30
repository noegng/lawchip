// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

interface IProcessor {
    function netlist(uint256 id) external view returns (bytes memory);
}

interface IFactory {
    function isCPU(address cpu) external view returns (bool);
}

/// @title RuleBook — append-only registry of laws etched into TapeOut circuits, and of declared platform formulas.
/// @notice A rule version can never be edited or deleted. A trip is judged by the version in force on its date.
///         Formulas are self-declared by an address; the registry never claims who that address is.
contract RuleBook {
    struct Rule {
        address processor;
        uint256 circuitId;
        bytes32 netlistHash;
        uint64 effectiveFrom;
        uint16 version;
        string sourceURI;
        string layoutURI;
    }

    struct Formula {
        address declarer;
        bytes32 label;
        address processor;
        uint256 circuitId;
        bytes32 netlistHash;
        bytes32 ruleJurisdiction;
        bytes32 ruleKey;
        uint16 ruleVersion;
    }

    IFactory public immutable factory;
    address public publisher;
    mapping(bytes32 => mapping(bytes32 => Rule[])) private _rules; // jurisdiction => key => versions (1..n)
    Formula[] private _formulas;

    event RulePublished(bytes32 indexed jurisdiction, bytes32 indexed key, uint16 version, address processor, uint256 circuitId, bytes32 netlistHash, uint64 effectiveFrom, string sourceURI);
    event FormulaDeclared(uint256 indexed index, address indexed declarer, bytes32 label, address processor, uint256 circuitId, bytes32 ruleJurisdiction, bytes32 ruleKey, uint16 ruleVersion);
    event PublisherChanged(address indexed previous, address indexed next);

    error NotPublisher();
    error NotAProcessor();
    error BadVersion();
    error BadDate();
    error NetlistMismatch();
    error NoRule();

    constructor(IFactory factory_, address publisher_) {
        factory = factory_;
        publisher = publisher_;
        emit PublisherChanged(address(0), publisher_);
    }

    modifier onlyPublisher() {
        if (msg.sender != publisher) revert NotPublisher();
        _;
    }

    function setPublisher(address next) external onlyPublisher {
        emit PublisherChanged(publisher, next);
        publisher = next;
    }

    /// @notice Publish version `version` of rule (jurisdiction, key). Versions are 1, 2, 3… in order, and dates never go back.
    function publishRule(
        bytes32 jurisdiction,
        bytes32 key,
        uint16 version,
        address processor,
        uint256 circuitId,
        bytes32 netlistHash,
        uint64 effectiveFrom,
        string calldata sourceURI,
        string calldata layoutURI
    ) external onlyPublisher {
        Rule[] storage list = _rules[jurisdiction][key];
        if (version != list.length + 1) revert BadVersion();
        if (list.length > 0 && effectiveFrom <= list[list.length - 1].effectiveFrom) revert BadDate();
        _checkCircuit(processor, circuitId, netlistHash);
        list.push(Rule(processor, circuitId, netlistHash, effectiveFrom, version, sourceURI, layoutURI));
        emit RulePublished(jurisdiction, key, version, processor, circuitId, netlistHash, effectiveFrom, sourceURI);
    }

    /// @notice Anyone may declare a formula circuit as "meant to comply with" a rule version.
    function declareFormula(
        bytes32 label,
        address processor,
        uint256 circuitId,
        bytes32 netlistHash,
        bytes32 ruleJurisdiction,
        bytes32 ruleKey,
        uint16 ruleVersion
    ) external returns (uint256 index) {
        if (ruleVersion == 0 || ruleVersion > _rules[ruleJurisdiction][ruleKey].length) revert NoRule();
        _checkCircuit(processor, circuitId, netlistHash);
        index = _formulas.length;
        _formulas.push(Formula(msg.sender, label, processor, circuitId, netlistHash, ruleJurisdiction, ruleKey, ruleVersion));
        emit FormulaDeclared(index, msg.sender, label, processor, circuitId, ruleJurisdiction, ruleKey, ruleVersion);
    }

    // ---- views ----------------------------------------------------------------------------------

    function versions(bytes32 jurisdiction, bytes32 key) external view returns (uint256) {
        return _rules[jurisdiction][key].length;
    }

    function ruleVersion(bytes32 jurisdiction, bytes32 key, uint16 version) external view returns (Rule memory) {
        Rule[] storage list = _rules[jurisdiction][key];
        if (version == 0 || version > list.length) revert NoRule();
        return list[version - 1];
    }

    function latest(bytes32 jurisdiction, bytes32 key) external view returns (Rule memory) {
        Rule[] storage list = _rules[jurisdiction][key];
        if (list.length == 0) revert NoRule();
        return list[list.length - 1];
    }

    /// @notice The version in force at `timestamp` (the trip date). Reverts with NoRule before the first version.
    function ruleAt(bytes32 jurisdiction, bytes32 key, uint64 timestamp) external view returns (Rule memory) {
        Rule[] storage list = _rules[jurisdiction][key];
        for (uint256 i = list.length; i > 0; --i) {
            if (list[i - 1].effectiveFrom <= timestamp) return list[i - 1];
        }
        revert NoRule();
    }

    function formulaCount() external view returns (uint256) {
        return _formulas.length;
    }

    function formula(uint256 index) external view returns (Formula memory) {
        return _formulas[index];
    }

    function _checkCircuit(address processor, uint256 circuitId, bytes32 netlistHash) private view {
        if (!factory.isCPU(processor)) revert NotAProcessor();
        if (keccak256(IProcessor(processor).netlist(circuitId)) != netlistHash) revert NetlistMismatch();
    }
}
