# Receipt printing — setup notes

The app prints receipts through the **browser's print system**, so the receipt
comes out on whatever printer the laptop/phone is connected to. No driver or
extra software is built into the app.

## How it works in the app

- In **Caisse**, the green **🖨 Reçu ✓** toggle controls auto-printing. When ON,
  validating an order opens the print dialog with a ready receipt. When OFF
  (grey), orders are saved silently with no printing — useful while testing.
- In **Commandes du jour**, the 🖨 button on any order **reprints** its receipt.
- Receipt layout (header text, footer text, paper width) comes from
  **Paramètres** and defaults to **80 mm thermal**.

## Choosing the paper width

Set it in **Paramètres → reçu**:
- `80mm` — standard thermal receipt printer (default)
- `58mm` — small/narrow thermal printer
- `a4` — ordinary inkjet/laser printer

## One-tap printing (skip the print dialog)

By default Chrome shows a print dialog each time. To make it print instantly
to the thermal printer, launch Chrome once in **kiosk-printing** mode:

**macOS**
```bash
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --kiosk-printing http://localhost:5173
```

**Windows** (create a desktop shortcut with this target)
```
"C:\Program Files\Google\Chrome\Application\chrome.exe" --kiosk-printing https://YOUR-APP-URL
```

Then in Chrome settings, set the **default printer** to the thermal printer.
With `--kiosk-printing`, validating an order prints immediately with no dialog.

## When the printer is chosen

Once Amine picks/buys a printer:
1. Install it on the laptop so it appears in the OS printer list.
2. Print a test page from the OS to confirm it works.
3. Set the matching paper width in **Paramètres**.
4. Set up the kiosk-printing shortcut above for one-tap receipts.
