import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BarcodeScanner, QrScanner } from '@kiosk/barcode';
import { dropTenantKeepers } from '@kiosk/core';
import { StaffShell, type PairScannerRenderer, type ScannerRenderer } from '@kiosk/staff';
import { API_BASE_URL } from './lib/config';
import { GroceryApp } from './GroceryApp';

// Drawn only when the person chooses to scan a pairing QR: the camera is asked for then, not at start.
const renderPairScanner: PairScannerRenderer = (props) => <QrScanner {...props} />;

// Drawn only when the person taps Scan at the counter or on a stock screen.
const renderItemScanner: ScannerRenderer = ({ onBarcode, onClose }) => (
  <BarcodeScanner onBarcode={({ value }) => onBarcode(value)} onClose={onClose} />
);

export function App() {
  // The typeface is the shell's: it loads Plus Jakarta Sans and paints nothing until the face is ready.
  return (
    <SafeAreaProvider>
      <StaffShell app="grocery" baseURL={API_BASE_URL} renderScanner={renderPairScanner} onRemoved={(shopId) => dropTenantKeepers(shopId)}>
        {(session) => <GroceryApp session={session} renderScanner={renderItemScanner} />}
      </StaffShell>
    </SafeAreaProvider>
  );
}
