import 'package:flutter/material.dart';
import 'package:provider/provider.dart';
import '../providers/wallet_provider.dart';

class OnboardingScreen extends StatefulWidget {
  const OnboardingScreen({super.key});

  @override
  State<OnboardingScreen> createState() => _OnboardingScreenState();
}

class _OnboardingScreenState extends State<OnboardingScreen> {
  bool _isImporting = false;
  final TextEditingController _importController = TextEditingController();

  @override
  Widget build(BuildContext context) {
    final wallet = Provider.of<WalletProvider>(context, listen: false);

    return Scaffold(
      body: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Column(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            const Spacer(),
            Container(
              width: 100,
              height: 100,
              decoration: BoxDecoration(
                color: Colors.blue[600],
                borderRadius: BorderRadius.circular(30),
              ),
              child: const Icon(Icons.star, size: 60, color: Colors.white),
            ),
            const SizedBox(height: 32),
            const Text(
              "Astro Wallet",
              style: TextStyle(fontSize: 32, fontWeight: FontWeight.bold),
            ),
            const Text(
              "The next generation of Web3 wallets.",
              style: TextStyle(color: Colors.grey),
            ),
            const Spacer(),
            if (!_isImporting) ...[
              ElevatedButton(
                onPressed: () => wallet.createWallet(),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.blue[600],
                  minimumSize: const Size(double.infinity, 56),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                ),
                child: const Text("Create a new wallet", style: TextStyle(color: Colors.white, fontSize: 18)),
              ),
              const SizedBox(height: 16),
              TextButton(
                onPressed: () => setState(() => _isImporting = true),
                child: const Text("Import existing wallet", style: TextStyle(color: Colors.blue)),
              ),
            ] else ...[
              TextField(
                controller: _importController,
                maxLines: 4,
                decoration: InputDecoration(
                  hintText: "Enter mnemonic phrase",
                  border: OutlineInputBorder(borderRadius: BorderRadius.circular(16)),
                  filled: true,
                  fillColor: const Color(0xFF0F172A),
                ),
              ),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => wallet.importWallet(_importController.text),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Colors.blue[600],
                  minimumSize: const Size(double.infinity, 56),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                ),
                child: const Text("Import Wallet", style: TextStyle(color: Colors.white, fontSize: 18)),
              ),
              TextButton(
                onPressed: () => setState(() => _isImporting = false),
                child: const Text("Back", style: TextStyle(color: Colors.grey)),
              ),
            ],
            const SizedBox(height: 48),
          ],
        ),
      ),
    );
  }
}
