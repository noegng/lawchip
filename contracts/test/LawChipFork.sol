// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import {Test, Vm} from "forge-std/Test.sol";
import {RuleBook, IFactory as IRBFactory} from "../src/RuleBook.sol";

interface IFactory {
    function createCPU(string calldata, string calldata, string calldata, uint256, uint256) external returns (address);
    function bem() external view returns (address);
    function cpuCount() external view returns (uint256);
    function cpuAt(uint256) external view returns (address);
}

interface IERC20 {
    function approve(address, uint256) external returns (bool);
}

interface IProc {
    function transistors() external view returns (address);
    function TAPEOUT_FEE() external view returns (uint256);
    function tapeout(bytes calldata, uint32, uint32) external payable returns (uint256);
    function eval(uint256, bytes calldata) external view returns (bytes memory);
    function netlist(uint256) external view returns (bytes memory);
}

interface ITr {
    function mint(uint256, uint256) external;
}

/// Fork of X Layer mainnet: create our own zero-price processor ("LawChip"), tape out the built circuits.
abstract contract LawChipFork is Test {
    IFactory constant FACTORY = IFactory(0x1f09DAeFA827f02CBb40967cc91b259763760761);
    address author = makeAddr("author");
    address cpu;
    string json;

    function _setUpFork() internal {
        vm.createSelectFork(vm.envString("FORK_RPC"));
        vm.deal(author, 10 ether);
        deal(FACTORY.bem(), author, 1e18);
        json = vm.readFile("../build/circuits.json");
        vm.startPrank(author);
        IERC20(FACTORY.bem()).approve(address(FACTORY), type(uint256).max);
        FACTORY.createCPU("LawChip", "LAW", "Laws etched into chips", 10_000_000, 0);
        cpu = FACTORY.cpuAt(FACTORY.cpuCount() - 1);
        IERC20(FACTORY.bem()).approve(IProc(cpu).transistors(), type(uint256).max);
        vm.stopPrank();
    }

    function _netlist(string memory k) internal view returns (bytes memory) {
        return vm.parseJsonBytes(json, string.concat(".", k, ".netlist"));
    }

    function _tapeout(string memory k) internal returns (uint256 id) {
        bytes memory nl = _netlist(k);
        uint256 nIn = vm.parseJsonUint(json, string.concat(".", k, ".nIn"));
        uint256 nOut = vm.parseJsonUint(json, string.concat(".", k, ".nOut"));
        (uint256 nand, uint256 latch) = _count(nl);
        vm.startPrank(author);
        ITr t = ITr(IProc(cpu).transistors());
        t.mint(0, nand);
        if (latch > 0) t.mint(1, latch);
        id = IProc(cpu).tapeout{value: IProc(cpu).TAPEOUT_FEE()}(nl, uint32(nIn), uint32(nOut));
        vm.stopPrank();
    }

    function _count(bytes memory nl) internal pure returns (uint256 nand, uint256 latch) {
        uint256 i;
        while (i < nl.length) {
            if (nl[i] == 0x00) { nand++; i += 7; } else { latch++; i += 4; }
        }
    }
}
