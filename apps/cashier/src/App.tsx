import React from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { QrScanner } from '@kiosk/barcode';
import { StaffShell, type PairScannerRenderer } from '@kiosk/staff';
import { CashierApp } from './CashierApp';
import { API_BASE_URL } from './lib/config';
import { exportUnsent } from './lib/export-unsent';
import { forgetTillData } from './lib/forget-till';

// Drawn only when the person chooses to scan a pairing QR: the camera is asked for then, not at start.
const renderScanner: PairScannerRenderer = (props) => <QrScanner {...props} />;

export function App() {
  return (
    <SafeAreaProvider>
      <StaffShell
        app="cashier"
        baseURL={API_BASE_URL}
        allowPassword
        isTill
        exportUnsent={exportUnsent}
        onRemoved={forgetTillData}
        renderScanner={renderScanner}
      >
        {(session) => <CashierApp session={session} />}
      </StaffShell>
    </SafeAreaProvider>
  );
}
