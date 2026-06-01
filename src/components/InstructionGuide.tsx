/**
 * InstructionGuide.tsx - Hướng dẫn thiết lập Google Sheets và Google Apps Script
 */
import { JSX, useState } from 'react';
import { Database, HelpCircle, Code, CheckCircle, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';

export default function InstructionGuide(): JSX.Element {
  const [isOpen, setIsOpen] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const codeGsGuide = `// Code.gs sơ lược (Để xem toàn bộ, mở file 'code.gs' trong hệ thống thư mục bên trái của dự án)
function doGet() { ... }
function doPost(e) { ... }`;

  return (
    <div className="bg-white border border-slate-100 rounded-2xl shadow-sm overflow-hidden transition-all duration-300">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 bg-gradient-to-r from-emerald-50/50 to-teal-50/20 hover:from-emerald-50 hover:to-teal-50/45 text-left transition-colors duration-200 cursor-pointer"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-100/80 text-emerald-700 rounded-lg">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm md:text-base">
              Hướng dẫn liên kết Google Sheets (Apps Script)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Để dữ liệu được ghi nhận thực tế vào bảng tính của bạn
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-slate-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-400" />
        )}
      </button>

      {isOpen && (
        <div className="p-5 border-t border-slate-50 space-y-6 text-slate-600 text-sm">
          {/* Bước 1 */}
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">
              Bước 1: Khởi tạo Google Sheets
            </span>
            <p className="text-slate-600 leading-relaxed pl-1">
              Bảng tính Google Sheets của bạn cần được khởi tạo các tab sau (hoặc hệ thống sẽ tự động khởi tạo khi chạy Apps Script lần đầu):
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-2 pl-1">
              <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 mb-1.5 font-medium text-slate-800">
                  <Database className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Tab: DM_TRUONG</span>
                </div>
                <p className="text-xs text-slate-500 mb-1">
                  Chứa danh mục các trường học:
                </p>
                <div className="font-mono text-[11px] text-slate-600 bg-white p-1.5 rounded border border-slate-200/60 overflow-x-auto space-y-0.5">
                  <div>Cột A: Xã/Phường</div>
                  <div>Cột B: Tên trường</div>
                  <div>Cột C: Cấp báo cáo (<span className="text-emerald-600">CAP THCS</span> hoặc <span className="text-indigo-600">CAP THPT</span>)</div>
                </div>
              </div>

              <div className="p-3 bg-slate-50/80 rounded-xl border border-slate-100">
                <div className="flex items-center gap-2 mb-1.5 font-medium text-slate-800">
                  <Database className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                  <span>Tab: CAP THCS / CAP THPT</span>
                </div>
                <p className="text-xs text-slate-500 mb-1">
                  Hai tab chứa dữ liệu nạp từ Form:
                </p>
                <div className="font-mono text-[11px] text-slate-600 bg-white p-1.5 rounded border border-slate-200/60 overflow-x-auto">
                  Thời gian nộp | Xã/Phường | Tên Trường | Ho_Ten_GV | Tien_Si | Thac_Si | Dai_Hoc | Ghi_Chu_Thua_Thieu
                </div>
              </div>
            </div>
          </div>

          {/* Bước 2 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700">
                Bước 2: Thiết lập Google Apps Script
              </span>
              <button
                onClick={() => copyToClipboard('code.gs-path', 'file-copy')}
                className="text-xs text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
              >
                {copiedText === 'file-copy' ? <Check className="w-3.5 h-3.5" /> : <Code className="w-3.5 h-3.5" />}
                <span>
                  {copiedText === 'file-copy' ? 'Đã hiểu' : 'Xem file code.gs'}
                </span>
              </button>
            </div>
            <p className="text-slate-600 leading-relaxed pl-1">
              Từ ứng dụng bảng tính Google Sheets, nhấp vào <strong>Tiện ích mở rộng (Extensions)</strong> &rarr; <strong>Apps Script</strong>.
              Tạo một tệp script mới và dán toàn bộ nội dung của tệp <strong>code.gs</strong> (bạn có thể tìm thấy file này tại thư mục gốc của ứng dụng).
            </p>
          </div>

          {/* Bước 3 */}
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-emerald-100 text-emerald-800">
              Bước 3: Triển khai Ứng dụng Web
            </span>
            <div className="pl-1 space-y-2 text-slate-600 leading-relaxed">
              <div className="flex items-start gap-2.5">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-600 flex-shrink-0" />
                <span>Nhấp nút <strong>Triển khai (Deploy)</strong> ở góc trên bên phải &rarr; chọn <strong>Triển khai mới (New deployment)</strong>.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-600 flex-shrink-0" />
                <span>Nhấp biểu tượng bánh răng cài đặt và chọn loại cấu hình là <strong>Ứng dụng web (Web app)</strong>.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-600 flex-shrink-0" />
                <span>Chọn <strong>Thực thi dưới danh nghĩa (Execute as)</strong> là <strong>Tôi (Me / email của bạn)</strong>.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-600 flex-shrink-0" />
                <span>Chọn <strong>Ai có quyền truy cập (Who has access)</strong> là <strong>Mọi người (Anyone)</strong>. Đây là thiết lập rất quan trọng để React gửi được dữ liệu.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-600 flex-shrink-0" />
                <span>Nhấp <strong>Triển khai (Deploy)</strong>, cấp quyền nếu được hỏi, sau đó <strong>Sao chép URL Ứng dụng Web</strong> nhận được.</span>
              </div>
            </div>
          </div>

          {/* Bước 4 */}
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800">
              Bước 4: Cài đặt URL vào Ứng dụng
            </span>
            <p className="text-slate-600 leading-relaxed pl-1">
              Dán URL Ứng dụng Web bạn đã sao chép ở Bước 3 vào ô <strong>"Đường dẫn Apps Script Web App"</strong> ở phần cấu hình trên giao diện để hệ thống kết nối trực tiếp với Google Sheets của bạn.
            </p>
          </div>

          <div className="bg-amber-50 border border-amber-200/50 rounded-xl p-3.5 text-xs text-amber-800 mt-2">
            <span className="font-semibold block mb-1 flex items-center gap-1.5">
              💡 Lưu ý kỹ thuật về CORS & no-cors
            </span>
            <p className="leading-relaxed">
              Theo yêu cầu, ứng dụng gửi biểu mẫu bằng phương thức <strong>no-cors (opaque)</strong> để tránh các rào cản CORS từ máy chủ Google Script. Điều này có nghĩa là trình duyệt sẽ không thể đọc phản hồi JSON trực tiếp từ Google Apps Script trả về, nhưng dữ liệu vẫn sẽ được ghi hoàn toàn thành công vào Google Sheets!
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
