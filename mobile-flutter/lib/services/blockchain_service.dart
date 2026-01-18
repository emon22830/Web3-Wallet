import 'package:web3dart/web3dart.dart';
import 'package:http/http.dart';
import 'package:bip39/bip39.dart' as bip39;
import 'package:hex/hex.dart';
import 'package:flutter/foundation.dart';
import 'dart:math';

class BlockchainService {
  final String _rpcUrl = "https://rpc.sepolia.org"; // Default to Sepolia
  late Web3Client _client;

  BlockchainService() {
    _client = Web3Client(_rpcUrl, Client());
  }

  /// Generates a new 12-word mnemonic phrase.
  String generateMnemonic() {
    return bip39.generateMnemonic();
  }

  /// Creates a private key from a mnemonic.
  String getPrivateKeyFromMnemonic(String mnemonic) {
    String seed = bip39.mnemonicToSeedHex(mnemonic);
    // Simple derivation for demonstration (production uses HD derivation)
    // For a real wallet, use a library that supports BIP-44 HD paths.
    return seed.substring(0, 64); 
  }

  /// Fetches the ETH balance for a given address.
  Future<EtherAmount> getBalance(String address) async {
    try {
      return await _client
          .getBalance(EthereumAddress.fromHex(address))
          .timeout(const Duration(seconds: 10));
    } catch (e) {
      debugPrint("Error fetching balance: $e");
      return EtherAmount.zero();
    }
  }

  /// Fetches ERC20 token balance.
  Future<EtherAmount> getTokenBalance(String address, String tokenAddress) async {
    try {
      final contract = DeployedContract(
        ContractAbi.fromJson(
          '[{"constant":true,"inputs":[{"name":"_owner","type":"address"}],"name":"balanceOf","outputs":[{"name":"balance","type":"uint256"}],"type":"function"}]',
          'AstroToken',
        ),
        EthereumAddress.fromHex(tokenAddress),
      );
      final balanceFunction = contract.function('balanceOf');
      final balance = await _client.call(
        contract: contract,
        function: balanceFunction,
        params: [EthereumAddress.fromHex(address)],
      ).timeout(const Duration(seconds: 10));
      
      return EtherAmount.fromUnitAndValue(EtherUnit.wei, balance.first);
    } catch (e) {
      debugPrint("Error fetching token balance: $e");
      return EtherAmount.zero();
    }
  }

  /// Sends ETH to a recipient.
  Future<String> sendEth({
    required String privateKey,
    required String receiverAddress,
    required double amount,
  }) async {
    try {
      EthPrivateKey credentials = EthPrivateKey.fromHex(privateKey);
      return await _client
          .sendTransaction(
            credentials,
            Transaction(
              to: EthereumAddress.fromHex(receiverAddress),
              value: EtherAmount.fromUnitAndValue(EtherUnit.ether, (amount * pow(10, 18)).toInt()),
            ),
            chainId: 11155111, // Sepolia Chain ID
          )
          .timeout(const Duration(seconds: 30));
    } catch (e) {
      debugPrint("Error sending ETH: $e");
      rethrow;
    }
  }

  /// Validates an Ethereum address.
  bool isValidAddress(String address) {
    try {
      EthereumAddress.fromHex(address);
      return true;
    } catch (e) {
      return false;
    }
  }
}
