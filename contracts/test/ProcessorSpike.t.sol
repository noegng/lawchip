// SPDX-License-Identifier: MIT
pragma solidity 0.8.30;

import {Test, Vm} from "forge-std/Test.sol";

interface IFactory {
    function createCPU(string calldata a, string calldata b, string calldata c, uint256 x, uint256 y) external returns (address);
    function deployFee() external view returns (uint256);
    function bem() external view returns (address);
    function cpuCount() external view returns (uint256);
    function cpuAt(uint256 i) external view returns (address);
}

interface IERC20 {
    function approve(address s, uint256 a) external returns (bool);
    function balanceOf(address a) external view returns (uint256);
}

interface IProc {
    function transistors() external view returns (address);
    function TAPEOUT_FEE() external view returns (uint256);
    function name() external view returns (string memory);
    function symbol() external view returns (string memory);
}

interface ITr {
    function mintPrice() external view returns (uint256);
    function protocolFee() external view returns (uint256);
    function supplyCap() external view returns (uint256);
}

contract ProcessorSpike is Test {
    IFactory constant F = IFactory(0x1f09DAeFA827f02CBb40967cc91b259763760761);

    function test_createCpuWithBem() public {
        vm.createSelectFork(vm.envString("FORK_RPC"));
        address author = makeAddr("author");
        vm.deal(author, 1 ether);
        IERC20 bem = IERC20(F.bem());
        deal(address(bem), author, 1e18);
        uint256 n0 = F.cpuCount();
        vm.startPrank(author);
        bem.approve(address(F), type(uint256).max);
        vm.recordLogs();
        address cpu = F.createCPU("LawChip", "LAW", "Laws etched into chips", 10_000_000, 0);
        vm.stopPrank();
        emit log_named_address("cpu", cpu);
        emit log_named_uint("count before", n0);
        emit log_named_uint("count after", F.cpuCount());
        emit log_named_uint("bem spent", 1e18 - bem.balanceOf(author));
        address cpuAt = F.cpuAt(F.cpuCount() - 1);
        emit log_named_address("cpuAt(last)", cpuAt);
        cpu = cpuAt;
        IProc p = IProc(cpu);
        ITr t = ITr(p.transistors());
        emit log_named_uint("mintPrice", t.mintPrice());
        emit log_named_uint("protocolFee", t.protocolFee());
        emit log_named_uint("supplyCap", t.supplyCap());
        emit log_named_uint("TAPEOUT_FEE", p.TAPEOUT_FEE());
        // mint 3 NAND and tape out a 1-gate circuit: out = NAND(in0, in1)
        uint256 okb0 = author.balance;
        uint256 bem0 = bem.balanceOf(author);
        vm.startPrank(author);
        bem.approve(address(t), type(uint256).max);
        (bool ok,) = address(t).call{value: t.mintPrice() * 3 + t.protocolFee()}(abi.encodeWithSignature("mint(uint256,uint256)", 0, 3));
        emit log_named_string("mint with value", ok ? "ok" : "revert");
        if (!ok) {
            (ok,) = address(t).call(abi.encodeWithSignature("mint(uint256,uint256)", 0, 3));
            emit log_named_string("mint without value", ok ? "ok" : "revert");
        }
        bytes memory nl = hex"00000002000003";
        (bool ok2, bytes memory ret) = cpu.call{value: p.TAPEOUT_FEE()}(abi.encodeWithSignature("tapeout(bytes,uint32,uint32)", nl, 2, 1));
        emit log_named_string("tapeout", ok2 ? "ok" : "revert");
        if (ok2) emit log_named_uint("circuit id", abi.decode(ret, (uint256)));
        vm.stopPrank();
        emit log_named_uint("okb spent (wei)", okb0 - author.balance);
        emit log_named_uint("bem spent (wei)", bem0 - bem.balanceOf(author));
    }
}
