import { QRCodeSVG } from 'qrcode.react';
import { formatDate } from '../utils/dates.js';

// All sizes use cqw (1% of the certificate's width), so it looks the same on a phone and on A4 paper.
export default function Certificate({ certificate }) {
  const { certificateId, studentName, eventTitle, society, eventDate } = certificate;
  // The current origin keeps the link correct on localhost and after deployment.
  const verifyUrl = `${window.location.origin}/verify/${certificateId}`;

  return (
    <div className="certificate @container bg-white text-slate-800 shadow-md print:shadow-none">
      <div className="flex h-full flex-col border-[1.2cqw] border-primary-700 p-[1cqw]">
        <div className="flex flex-1 flex-col items-center justify-between border-[0.15cqw] border-primary-700 px-[6cqw] py-[3.5cqw] text-center">
          <p className="text-[2.2cqw] font-bold text-primary-700">CampusHub</p>

          <div>
            <h1 className="font-serif text-[5cqw] leading-tight text-slate-900">Certificate of Attendance</h1>
            <p className="mt-[2.5cqw] text-[1.7cqw]">This certificate is awarded to</p>
            <p className="mx-auto mt-[1cqw] w-fit max-w-[80cqw] border-b-[0.15cqw] border-slate-300 px-[3cqw] pb-[0.8cqw] font-serif text-[4.2cqw] leading-tight break-words text-primary-700 italic">
              {studentName}
            </p>
            <p className="mt-[2cqw] text-[1.7cqw]">for attending</p>
            <p className="mx-auto mt-[0.6cqw] max-w-[75cqw] text-[2.6cqw] leading-tight font-semibold break-words text-slate-900">
              {eventTitle}
            </p>
            <p className="mt-[1cqw] text-[1.7cqw] break-words">organized by {society}</p>
          </div>

          <div className="flex w-full items-end justify-between text-left text-[1.4cqw]">
            <dl className="space-y-[0.8cqw]">
              <div>
                <dt className="text-slate-500">Event date</dt>
                <dd className="font-semibold">{formatDate(eventDate)}</dd>
              </div>
              <div>
                <dt className="text-slate-500">Certificate ID</dt>
                <dd className="font-mono font-semibold">{certificateId}</dd>
              </div>
            </dl>
            <div className="flex items-end gap-[1.2cqw]">
              <p className="max-w-[30cqw] text-right text-[1.2cqw] break-all text-slate-500">
                Scan or visit to verify
                <br />
                {verifyUrl}
              </p>
              <QRCodeSVG value={verifyUrl} title="Verification link" className="size-[9cqw] shrink-0" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
