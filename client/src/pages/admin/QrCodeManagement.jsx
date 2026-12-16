import React, { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import AdminLayout from '../../components/AdminLayout';
import {
  Download,
  Copy,
  Check,
  Printer,
  QrCode,
  ShieldAlert,
  Share2,
  Image as ImageIcon,
  MessageCircle,
} from 'lucide-react';

const QrCodeManagement = () => {
  const defaultStudentUrl = `${window.location.origin}/student/login`;
  const [portalUrl, setPortalUrl] = useState(defaultStudentUrl);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedImg, setCopiedImg] = useState(false);
  const [shareStatus, setShareStatus] = useState('');
  const qrWrapperRef = useRef(null);

  const showTempStatus = (msg) => {
    setShareStatus(msg);
    setTimeout(() => setShareStatus(''), 3000);
  };

  // Helper: Convert QR Canvas to PNG Blob
  const getQrBlob = () => {
    return new Promise((resolve) => {
      const canvas = qrWrapperRef.current?.querySelector('canvas');
      if (!canvas) return resolve(null);
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    });
  };

  // 1. Copy URL Link
  const handleCopyUrl = () => {
    navigator.clipboard.writeText(portalUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  // 2. Copy QR Image to Clipboard (Paste directly in WhatsApp Web / Email)
  const handleCopyQrImage = async () => {
    try {
      const blob = await getQrBlob();
      if (!blob) return;

      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([
          new window.ClipboardItem({ 'image/png': blob }),
        ]);
        setCopiedImg(true);
        showTempStatus('QR image copied! Press Ctrl+V in WhatsApp Web or Email to paste.');
        setTimeout(() => setCopiedImg(false), 2500);
      } else {
        handleDownloadPng();
        showTempStatus('Clipboard image copy not supported here — QR downloaded instead.');
      }
    } catch (err) {
      handleDownloadPng();
      showTempStatus('QR image downloaded so you can attach and share it.');
    }
  };

  // 3. Native Web Share (Shares QR PNG File + Link on Mobile & Supported Desktop Browsers)
  const handleNativeShare = async () => {
    const shareTitle = 'Incubation Daily Report Portal';
    const shareText = `Scan this QR code or open the link to submit your Daily Incubation Report:\n${portalUrl}`;

    try {
      const blob = await getQrBlob();
      const file = blob
        ? new File([blob], 'Incubation_Student_Portal_QR.png', { type: 'image/png' })
        : null;

      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          files: [file],
        });
        showTempStatus('QR Code shared successfully!');
        return;
      }

      if (navigator.share) {
        await navigator.share({
          title: shareTitle,
          text: shareText,
          url: portalUrl,
        });
        showTempStatus('Portal link shared!');
        return;
      }

      // Desktop fallback if Web Share API is unavailable
      await handleCopyQrImage();
    } catch (err) {
      if (err.name !== 'AbortError') {
        await handleCopyQrImage();
      }
    }
  };

  // 4. Direct WhatsApp Share
  const handleWhatsAppShare = () => {
    const message = encodeURIComponent(
      `*Incubation Daily Report Portal*\n\nLogin with your Register Number and submit your daily learning report:\n${portalUrl}`
    );
    window.open(`https://wa.me/?text=${message}`, '_blank', 'noopener,noreferrer');
  };

  // 5. Download QR PNG
  const handleDownloadPng = () => {
    const canvas = qrWrapperRef.current?.querySelector('canvas');
    if (!canvas) return;
    const pngUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = pngUrl;
    link.download = 'Incubation_Student_Portal_QR.png';
    link.click();
  };

  return (
    <AdminLayout
      title="QR Code Management"
      subtitle="Generate, share, and print the student portal QR code for the incubation lab"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: URL Configuration & Share Controls */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Student Portal QR & Share</h2>
              <p className="text-xs text-slate-500">
                Share the QR code directly with students or print it for the lab
              </p>
            </div>
          </div>

          {shareStatus && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium px-3.5 py-2.5 rounded-xl">
              {shareStatus}
            </div>
          )}

          {/* Student Login URL Input */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Student Login URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={portalUrl}
                onChange={(e) => setPortalUrl(e.target.value)}
                className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              <button
                type="button"
                onClick={handleCopyUrl}
                className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 transition"
              >
                {copiedUrl ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
                {copiedUrl ? 'Copied' : 'Copy Link'}
              </button>
            </div>
          </div>

          {/* Share Options Section */}
          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Quick Share Options
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center justify-center gap-2 bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold px-3.5 py-2.5 rounded-xl shadow-sm transition"
              >
                <Share2 className="w-4 h-4" /> Share QR
              </button>

              <button
                type="button"
                onClick={handleCopyQrImage}
                className="inline-flex items-center justify-center gap-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold px-3.5 py-2.5 rounded-xl transition"
              >
                {copiedImg ? (
                  <Check className="w-4 h-4 text-emerald-600" />
                ) : (
                  <ImageIcon className="w-4 h-4" />
                )}
                {copiedImg ? 'Image Copied' : 'Copy QR Image'}
              </button>

              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2.5 rounded-xl shadow-sm transition"
              >
                <MessageCircle className="w-4 h-4" /> WhatsApp
              </button>
            </div>
          </div>

          {/* Security Note */}
          <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-4 space-y-1.5 text-xs text-slate-700">
            <p className="font-bold text-blue-900 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-blue-700" /> Security & Privacy Flow
            </p>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              <li>Scanning opens the Student Login page (`/student/login`).</li>
              <li>Students must authenticate with their Register Number and Password.</li>
              <li>Each student can only submit and view their own personal reports.</li>
            </ul>
          </div>

          {/* Download & Print Buttons */}
          <div className="flex flex-wrap gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleDownloadPng}
              className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-4 py-2.5 rounded-xl transition"
            >
              <Download className="w-4 h-4" /> Download PNG
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-sm transition"
            >
              <Printer className="w-4 h-4" /> Print Lab Poster
            </button>
          </div>
        </div>

        {/* Right: Printable QR Poster Preview */}
        <div className="lg:col-span-6">
          <div className="bg-white rounded-2xl border-2 border-slate-900 p-8 text-center shadow-md max-w-md mx-auto">
            <span className="inline-block bg-blue-700 text-white text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-3">
              College Incubation Centre
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              Daily Learning & Activity Log
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-6">
              Scan with your phone camera before leaving the incubation lab
            </p>

            <div
              ref={qrWrapperRef}
              className="inline-block p-4 bg-white rounded-2xl border border-slate-200 shadow-inner"
            >
              <QRCodeCanvas
                value={portalUrl || defaultStudentUrl}
                size={220}
                bgColor="#ffffff"
                fgColor="#0f172a"
                level="H"
                includeMargin={true}
              />
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold text-slate-800">
                1. Scan QR • 2. Login with Register No • 3. Submit Daily Report
              </p>
              <p className="text-[11px] font-mono text-slate-400 mt-1 break-all">{portalUrl}</p>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default QrCodeManagement;
