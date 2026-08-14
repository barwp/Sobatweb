import React, { useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { CheckCircle2, Globe, ExternalLink, Copy, X, Sparkles, ShieldCheck } from 'lucide-react';
import confetti from 'canvas-confetti';

export const PublishSuccessModal: React.FC = () => {
  const {
    isPublishModalOpen,
    setIsPublishModalOpen,
    website,
    publishWebsite,
    navigate,
    addToast,
  } = useApp();

  const [step, setStep] = React.useState<'confirm' | 'success'>('confirm');

  useEffect(() => {
    if (isPublishModalOpen) {
      setStep('confirm');
    }
  }, [isPublishModalOpen]);

  if (!isPublishModalOpen) return null;

  const handleConfirmPublish = () => {
    publishWebsite();
    setStep('success');
    try {
      confetti({
        particleCount: 80,
        spread: 65,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // ignore
    }
  };

  const copyUrl = () => {
    navigator.clipboard?.writeText(`https://${website.fullDomain}`);
    addToast({
      type: 'info',
      title: 'Link Disalin',
      message: `URL https://${website.fullDomain} berhasil disalin.`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
        {step === 'confirm' ? (
          <div className="p-6">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mb-4">
              <Globe className="w-6 h-6" />
            </div>

            <h3 className="text-lg font-semibold text-slate-900">
              Publikasikan Website Sekolah?
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Seluruh perubahan terbaru pada teks, gambar, program jurusan, dan halaman akan langsung tampil secara publik untuk calon siswa dan orang tua.
            </p>

            <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div className="truncate mr-2">
                <span className="text-[11px] text-slate-400 block">Target Subdomain:</span>
                <span className="font-semibold text-sky-700 font-mono">https://{website.fullDomain}</span>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md shrink-0">
                <ShieldCheck className="w-3 h-3" /> SSL Aktif
              </span>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                onClick={() => setIsPublishModalOpen(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
              >
                Batal
              </button>
              <button
                onClick={handleConfirmPublish}
                className="px-5 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-xl shadow-xs transition-all flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Publikasikan Sekarang</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-lg font-semibold text-slate-900">
              Website Berhasil Dipublish!
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Website sekolah Anda telah aktif dan dapat diakses publik dari seluruh dunia.
            </p>

            <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
              <span className="text-xs font-mono font-medium text-slate-800 truncate">
                https://{website.fullDomain}
              </span>
              <button
                onClick={copyUrl}
                className="p-1.5 hover:bg-slate-200 text-slate-600 rounded-lg transition-colors"
                title="Salin Link"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-6 flex flex-col gap-2">
              <button
                onClick={() => {
                  setIsPublishModalOpen(false);
                  navigate('/site/sobat');
                }}
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl transition-all shadow-xs flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Buka Website Publik</span>
              </button>
              <button
                onClick={() => setIsPublishModalOpen(false)}
                className="w-full py-2 text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors"
              >
                Lanjutkan Mengedit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
