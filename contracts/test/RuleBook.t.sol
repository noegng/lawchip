// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import {LawChipFork, IProc} from "./LawChipFork.sol";
import {RuleBook, IFactory as IRBFactory} from "../src/RuleBook.sol";

contract RuleBookTest is LawChipFork {
    RuleBook book;
    uint256 lawId;
    uint256 r1Id;
    uint256 r2Id;
    bytes32 constant ID = "ID";
    bytes32 constant KEY = "2W-CUT";
    uint64 constant JULY_1 = 1782864000; // 2026-07-01 00:00 UTC

    function setUp() public {
        _setUpFork();
        lawId = _tapeout("law");
        r1Id = _tapeout("rideco1");
        r2Id = _tapeout("rideco2");
        book = new RuleBook(IRBFactory(address(0x1f09DAeFA827f02CBb40967cc91b259763760761)), author);
    }

    function _hash(uint256 id) internal view returns (bytes32) {
        return keccak256(IProc(cpu).netlist(id));
    }

    function _publish(uint16 v, uint256 id, uint64 at) internal {
        bytes32 h = _hash(id);
        vm.prank(author);
        book.publishRule(ID, KEY, v, cpu, id, h, at, "Perpres 27/2026; KP 564/2022", "lawchip://layout/ID-2W-CUT");
    }

    function test_publishAndRead() public {
        _publish(1, lawId, JULY_1);
        RuleBook.Rule memory r = book.latest(ID, KEY);
        assertEq(r.circuitId, lawId);
        assertEq(r.version, 1);
        assertEq(book.versions(ID, KEY), 1);
    }

    function test_versionsOnlyGrowInOrder() public {
        _publish(1, lawId, JULY_1);
        bytes32 h = _hash(lawId);
        vm.prank(author);
        vm.expectRevert(RuleBook.BadVersion.selector);
        book.publishRule(ID, KEY, 1, cpu, lawId, h, JULY_1 + 1, "", "");
        vm.prank(author);
        vm.expectRevert(RuleBook.BadVersion.selector);
        book.publishRule(ID, KEY, 3, cpu, lawId, h, JULY_1 + 1, "", "");
        vm.prank(author);
        vm.expectRevert(RuleBook.BadDate.selector);
        book.publishRule(ID, KEY, 2, cpu, lawId, h, JULY_1, "", "");
    }

    function test_ruleAtPicksTheVersionInForce() public {
        _publish(1, lawId, JULY_1);
        _publish(2, r2Id, JULY_1 + 30 days); // any circuit: what matters is the date logic
        vm.expectRevert(RuleBook.NoRule.selector);
        book.ruleAt(ID, KEY, JULY_1 - 1);
        assertEq(book.ruleAt(ID, KEY, JULY_1).version, 1);
        assertEq(book.ruleAt(ID, KEY, JULY_1 + 29 days).version, 1);
        assertEq(book.ruleAt(ID, KEY, JULY_1 + 30 days).version, 2);
        assertEq(book.ruleVersion(ID, KEY, 1).circuitId, lawId); // version 1 still there, unchanged
    }

    function test_wrongNetlistHashRefused() public {
        vm.prank(author);
        vm.expectRevert(RuleBook.NetlistMismatch.selector);
        book.publishRule(ID, KEY, 1, cpu, lawId, keccak256("not the netlist"), JULY_1, "", "");
    }

    function test_notAProcessorRefused() public {
        vm.prank(author);
        vm.expectRevert(RuleBook.NotAProcessor.selector);
        book.publishRule(ID, KEY, 1, address(book), lawId, bytes32(0), JULY_1, "", "");
    }

    function test_onlyPublisherPublishes() public {
        bytes32 h = _hash(lawId);
        vm.expectRevert(RuleBook.NotPublisher.selector);
        book.publishRule(ID, KEY, 1, cpu, lawId, h, JULY_1, "", "");
        address assoc = makeAddr("association multisig");
        vm.prank(author);
        book.setPublisher(assoc);
        vm.prank(assoc);
        book.publishRule(ID, KEY, 1, cpu, lawId, h, JULY_1, "", "");
        assertEq(book.versions(ID, KEY), 1);
    }

    function test_anyoneDeclaresAFormula_declarerIsSender() public {
        _publish(1, lawId, JULY_1);
        bytes32 h = _hash(r1Id);
        address someone = makeAddr("someone");
        vm.prank(someone);
        uint256 i = book.declareFormula("RideCo v1 (fictional)", cpu, r1Id, h, ID, KEY, 1);
        RuleBook.Formula memory f = book.formula(i);
        assertEq(f.declarer, someone);
        assertEq(f.circuitId, r1Id);
        vm.expectRevert(RuleBook.NoRule.selector);
        book.declareFormula("x", cpu, r1Id, h, ID, KEY, 2);
        vm.expectRevert(RuleBook.NetlistMismatch.selector);
        book.declareFormula("x", cpu, r1Id, bytes32(0), ID, KEY, 1);
    }

    function test_lawCircuitOnChainMatchesDemoVector() public view {
        // Zone II, 12 km, fare Rp 32 000 (T=320), payout Rp 25 600 (G=256): ok=0, r1=0, r2=1, r3=1, r4=1
        bytes memory inBits = _pack();
        bytes memory out = IProc(cpu).eval(lawId, inBits);
        assertEq(uint8(out[0]) & 0x1f, 0x1c); // ok=0, r1_cut=0, r2_floor=1, r3_ceiling=1, r4_zone=1 (same as Python)
    }

    /// T=320 | P=320 | G=256 | D=120 | Z=2 packed LSB-first on 53 bits.
    function _pack() internal pure returns (bytes memory b) {
        b = new bytes(7);
        uint256 x = 320 | (uint256(320) << 14) | (uint256(256) << 28) | (uint256(120) << 42) | (uint256(2) << 51);
        for (uint256 i; i < 7; ++i) b[i] = bytes1(uint8(x >> (8 * i)));
    }
}
