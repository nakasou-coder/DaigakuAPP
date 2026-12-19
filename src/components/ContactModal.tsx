import { Mail, X } from 'lucide-react';

// 連絡先メールアドレス。公開前に実際のアドレスを設定してください。
export const CONTACT_EMAIL = '';

interface ContactModalProps {
  onClose: () => void;
}

export function ContactModal({ onClose }: ContactModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-[1px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-xl w-full max-w-md shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 id="contact-modal-title" className="text-[16px] font-bold text-slate-900">
            お問い合わせ
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="閉じる"
            className="p-2.5 -m-1 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-[13px] text-slate-600 leading-relaxed">
          <p>
            「大学マネージャー」に関するご要望・不具合のご報告は、以下のメールアドレスまでご連絡ください。
          </p>
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
            <div className="text-[11.5px] font-semibold text-slate-500">
              サポート窓口
            </div>
            {CONTACT_EMAIL ? (
              <a
                href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('大学マネージャーについて')}`}
                className="inline-flex items-center gap-2 text-[13.5px] font-semibold text-[#1B5E20] hover:underline break-all"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span>{CONTACT_EMAIL}</span>
              </a>
            ) : (
              <p className="text-[13px] text-slate-500">連絡先は現在準備中です。</p>
            )}
          </div>
          <p className="text-[12px] text-slate-500">
            ※ 授業データ・出席記録・持ち物リストはお使いのブラウザ（localStorage）にのみ保存され、外部サーバーへ送信されることはありません。
          </p>
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-[13px] font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-lg transition-colors"
          >
            閉じる
          </button>
        </div>
      </div>
    </div>
  );
}
