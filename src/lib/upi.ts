import QRCode from 'qrcode';

type UpiPayment = { id: string; name: string; amount: number; note: string };

/** A UPI link that fills in the payee, amount and note. Kept to plain characters, as some UPI apps reject others. */
export function upiLink({ id, name, amount, note }: UpiPayment) {
  const plainNote = note.replace(/[^a-zA-Z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 50).trim();
  return `upi://pay?pa=${id}&pn=${encodeURIComponent(name)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(plainNote)}`;
}

/** The QR code for some text, as an SVG path with one unit per module. */
export function qrPath(text: string) {
  const { size, data } = QRCode.create(text, { errorCorrectionLevel: 'M' }).modules;
  let path = '';
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[y * size + x]) path += `M${x} ${y}h1v1h-1z`;
    }
  }
  return { size, path };
}
