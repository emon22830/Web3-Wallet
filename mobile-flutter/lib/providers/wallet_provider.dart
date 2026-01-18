import 'package:flutter/material.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../services/blockchain_service.dart';
import 'package:web3dart/web3dart.dart';

class WalletProvider with ChangeNotifier {
  final BlockchainService _blockchainService = BlockchainService();
  final FlutterSecureStorage _storage = const FlutterSecureStorage(
    aOptions: AndroidOptions(encryptedSharedPreferences: true),
  );

  String? _mnemonic;
  String? _privateKey;
  String? _address;
  double _balance = 0.0;
  double _tokenBalance = 0.0;
  bool _isLoading = false;

  String? get mnemonic => _mnemonic;
  String? get address => _address;
  double get balance => _balance;
  double get tokenBalance => _tokenBalance;
  bool get isLoading => _isLoading;

  WalletProvider() {
    _loadWallet();
  }

  Future<void> _loadWallet() async {
    _isLoading = true;
    notifyListeners();

    try {
      // Read with a timeout to prevent absolute hang
      _mnemonic = await _storage.read(key: 'mnemonic').timeout(
        const Duration(seconds: 3),
        onTimeout: () => null,
      );

      if (_mnemonic != null) {
        _privateKey = _blockchainService.getPrivateKeyFromMnemonic(_mnemonic!);
        final credentials = EthPrivateKey.fromHex(_privateKey!);
        _address = credentials.address.hex;
        // Don't await fetchBalance here, let it happen in background
        fetchBalance(); 
      }
    } catch (e) {
      debugPrint("Error loading wallet: $e");
    } finally {
      // Ensure we always stop loading
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> createWallet() async {
    _isLoading = true;
    notifyListeners();

    try {
      String m = _blockchainService.generateMnemonic();
      await _storage.write(key: 'mnemonic', value: m);
      _mnemonic = m;
      
      _privateKey = _blockchainService.getPrivateKeyFromMnemonic(m);
      final credentials = EthPrivateKey.fromHex(_privateKey!);
      _address = credentials.address.hex;
      
      await fetchBalance();
    } catch (e) {
      debugPrint("Error creating wallet: $e");
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> importWallet(String m) async {
    _isLoading = true;
    notifyListeners();

    try {
      await _storage.write(key: 'mnemonic', value: m);
      _mnemonic = m;
      _privateKey = _blockchainService.getPrivateKeyFromMnemonic(m);
      final credentials = EthPrivateKey.fromHex(_privateKey!);
      _address = credentials.address.hex;
      
      await fetchBalance();
    } catch (e) {
      debugPrint("Error importing wallet: $e");
    } finally {
      _isLoading = false;
      notifyListeners();
    }
  }

  Future<void> fetchBalance() async {
    if (_address != null) {
      try {
        final results = await Future.wait([
          _blockchainService.getBalance(_address!),
          // Use the actual deployed address from local test
          _blockchainService.getTokenBalance(_address!, "0x5FbDB2315678afecb367f032d93F642f64180aa3"),
        ]);
        
        _balance = results[0].getValueInUnit(EtherUnit.ether);
        _tokenBalance = results[1].getValueInUnit(EtherUnit.ether);
        notifyListeners();
      } catch (e) {
        debugPrint("Error in fetchBalance: $e");
      }
    }
  }

  Future<void> sendEth(String recipient, double amount) async {
    if (_privateKey != null) {
      await _blockchainService.sendEth(
        privateKey: _privateKey!,
        receiverAddress: recipient,
        amount: amount,
      );
      await fetchBalance();
    }
  }

  Future<void> logout() async {
    await _storage.deleteAll();
    _mnemonic = null;
    _privateKey = null;
    _address = null;
    _balance = 0.0;
    notifyListeners();
  }
}
