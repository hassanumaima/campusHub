import { QRCodeSVG } from 'qrcode.react';

// Always black on white with a margin, also in the dark theme, because scanners need that.
export default function TicketQr({ ticketCode, size, className = '' }) {
  return (
    <div className={`w-fit rounded-lg bg-white p-3 ${className}`}>
      <QRCodeSVG value={ticketCode} size={size} title={`QR code for ticket ${ticketCode}`} />
    </div>
  );
}
