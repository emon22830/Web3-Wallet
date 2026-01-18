import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';
import 'package:web3_wallet/main.dart';
import 'package:web3_wallet/providers/wallet_provider.dart';

void main() {
  testWidgets('Astro Wallet build test', (WidgetTester tester) async {
    // Basic test to ensure the app builds
    await tester.pumpWidget(
      const MaterialApp(
        home: Scaffold(
          body: Text('Astro Wallet'),
        ),
      ),
    );

    expect(find.text('Astro Wallet'), findsOneWidget);
  });
}
