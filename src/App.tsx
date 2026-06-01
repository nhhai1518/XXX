/**
 * App.tsx - Phần mềm nhập liệu thông tin giáo viên tích hợp Google Sheets & Apps Script
 * Thiết kế sạch, giao diện trực quan, hỗ trợ chế độ kết nối trực tiếp và demo ngoại tuyến.
 */
import React, { JSX, useState, useEffect, useMemo } from 'react';
import { 
  School, 
  MapPin, 
  User, 
  GraduationCap, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Database, 
  History, 
  BarChart3, 
  Settings, 
  Send, 
  RefreshCw, 
  Trash2, 
  Copy, 
  Check, 
  Sparkles,
  ToggleLeft,
  ToggleRight,
  ChevronDown,
  Eye,
  EyeOff
} from 'lucide-react';
import { School as SchoolType, TeacherSubmission } from './types';
import { MOCK_SCHOOLS } from './data';
import InstructionGuide from './components/InstructionGuide';

export default function App(): JSX.Element {
  // --- Cấu hình qua Biến môi trường Vercel (theo đúng yêu cầu) ---
  const scriptUrl = (import.meta as any).env.VITE_APPS_SCRIPT_URL || (import.meta as any).env.VITE_SCRIPT_URL || "";
  const spreadsheetId = (import.meta as any).env.VITE_SPREADSHEET_ID || "";
  
  // Luôn bắt buộc kết nối thực tế nếu có scriptUrl
  const useRealConnection = !!scriptUrl;

  // --- Dữ liệu trường học ---
  const [schools, setSchools] = useState<SchoolType[]>(MOCK_SCHOOLS);
  const [loadingSchools, setLoadingSchools] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  // --- Trạng thái Biểu mẫu ---
  const [selectedXaPhuong, setSelectedXaPhuong] = useState<string>('');
  const [selectedSchoolName, setSelectedSchoolName] = useState<string>('');
  const [hoTenGV, setHoTenGV] = useState<string>('');
  const [tienSi, setTienSi] = useState<boolean>(false);
  const [thacSi, setThacSi] = useState<boolean>(false);
  const [daiHoc, setDaiHoc] = useState<boolean>(true); // Thường mặc định Đại học là true
  const [ghiChu, setGhiChu] = useState<string>('');

  // --- Đồng bộ & Phản hồi ---
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submissionStatus, setSubmissionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [successInfo, setSuccessInfo] = useState<string>('');
  const [formValidationError, setFormValidationError] = useState<string | null>(null);

  // --- Thêm Lịch sử Giao dịch (Local Storage - dùng cho thống kê nhanh if any) ---
  const [recentLogs, setRecentLogs] = useState<TeacherSubmission[]>(() => {
    const saved = localStorage.getItem('EDUCATIONAL_SUBMISSION_LOGS');
    return saved ? JSON.parse(saved) : [];
  });

  // Tải lại danh sách tự động ngay khi mount
  useEffect(() => {
    if (scriptUrl) {
      handleFetchSchools();
    } else {
      setSchools(MOCK_SCHOOLS);
    }
  }, []);

  // Lưu lịch sử giao dịch vào localStorage
  useEffect(() => {
    localStorage.setItem('EDUCATIONAL_SUBMISSION_LOGS', JSON.stringify(recentLogs));
  }, [recentLogs]);

  // --- Trích xuất danh sách Xã/Phường độc nhất từ dữ liệu trường đang có ---
  const listXaPhuong = useMemo(() => {
    const unique = new Set(schools.map(s => s.xaPhuong));
    return Array.from(unique).sort();
  }, [schools]);

  // --- Lọc các trường học trực thuộc Xã/Phường được tuyển chọn ---
  const filteredSchools = useMemo(() => {
    if (!selectedXaPhuong) return [];
    return schools.filter(s => s.xaPhuong === selectedXaPhuong);
  }, [selectedXaPhuong, schools]);

  // --- Lấy thông tin cấp báo cáo của trường đang chọn ---
  const currentSchoolObject = useMemo(() => {
    if (!selectedSchoolName) return null;
    return schools.find(s => s.tenTruong === selectedSchoolName) || null;
  }, [selectedSchoolName, schools]);

  // --- Fetch danh mục trường từ Google Sheets (doGet) ---
  const handleFetchSchools = async () => {
    if (!scriptUrl) {
      setLoadError("Vui lòng nhập đường dẫn Google Apps Script Web App trước khi kết nối.");
      return;
    }
    
    setLoadingSchools(true);
    setLoadError(null);
    try {
      // Gọi qua API backend để tải, hoặc trực tiếp nếu được phép
      const response = await fetch(scriptUrl);
      if (!response.ok) {
        throw new Error(`Mã phản hồi từ máy chủ: ${response.status}`);
      }
      const json = await response.json();
      if (json.status === "success" && Array.isArray(json.data)) {
        if (json.data.length > 0) {
          setSchools(json.data);
          setLoadError(null);
        } else {
          setLoadError("Danh mục trường học trên Google Sheets đang rỗng. Đã tải danh mục mẫu.");
          setSchools(MOCK_SCHOOLS);
        }
      } else {
        throw new Error(json.message || "Định dạng JSON nhận được không phù hợp");
      }
    } catch (err: any) {
      console.error(err);
      setLoadError(`Không thể tải dữ liệu tự động (${err.message}). Đã đồng bộ bằng danh mục dự phòng tích hợp.`);
      // Vẫn giữ danh mục mẫu để không gián đoạn trải nghiệm của người dùng
      setSchools(MOCK_SCHOOLS);
    } finally {
      setLoadingSchools(false);
    }
  };

  // --- Xử lý gửi biểu mẫu nhập liệu ---
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormValidationError(null);
    setSubmissionStatus('idle');

    // Xác thực dữ liệu cơ bản
    if (!selectedXaPhuong) {
      setFormValidationError("Vui lòng chọn Xã/Phường.");
      return;
    }
    if (!selectedSchoolName) {
      setFormValidationError("Vui lòng chọn Tên Trường.");
      return;
    }
    if (!hoTenGV.trim()) {
      setFormValidationError("Vui lòng nhập họ và tên giáo viên.");
      return;
    }

    const currentCap = currentSchoolObject?.capBaoCao || "CAP THCS";

    // Chuẩn bị payload theo đúng cấu trúc yêu cầu
    const payload = {
      xaPhuong: selectedXaPhuong,
      tenTruong: selectedSchoolName,
      capBaoCao: currentCap,
      hoTenGV: hoTenGV.trim(),
      tienSi: tienSi ? "X" : "",
      thacSi: thacSi ? "X" : "",
      daiHoc: daiHoc ? "X" : "",
      ghiChu: ghiChu.trim()
    };

    setIsSubmitting(true);

    try {
      // Gọi fetch bắt buộc chế độ no-cors để chặn CORS
      await fetch(scriptUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8' // Giúp tránh CORS preflight
        },
        body: JSON.stringify(payload)
      });

      setSubmissionStatus('success');
      setSuccessInfo(`Đã gửi dữ liệu giáo viên ${hoTenGV.trim()} lên Google Sheets (Tab ${currentCap}) thành công!`);
      
      // Reset thông tin nhập liệu giáo viên (giữ lại trường học để tiện nhập tiếp nhiều người)
      setHoTenGV('');
      setTienSi(false);
      setThacSi(false);
      setDaiHoc(true);
      setGhiChu('');

    } catch (error: any) {
      console.error("Lỗi POST form: ", error);
      setSubmissionStatus('error');
      setFormValidationError(`Không thể ghi dữ liệu: ${error.message || "Lỗi đường truyền mạng"}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Cho phép thiết lập lại toàn bộ Form
  const handleResetForm = () => {
    setSelectedXaPhuong('');
    setSelectedSchoolName('');
    setHoTenGV('');
    setTienSi(false);
    setThacSi(false);
    setDaiHoc(true);
    setGhiChu('');
    setFormValidationError(null);
    setSubmissionStatus('idle');
  };

  // --- Kiểm tra nếu thiếu cấu hình kết nối ứng dụng ---
  if (!scriptUrl) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-rose-200 rounded-2xl p-8 shadow-sm text-center space-y-5">
          <div className="w-14 h-14 bg-rose-50 border border-rose-100 rounded-full flex items-center justify-center mx-auto text-rose-500">
            <AlertCircle className="w-7 h-7" />
          </div>
          <div className="space-y-2">
            <h2 className="text-lg font-bold text-slate-900">Thiếu cấu hình kết nối</h2>
            <p className="text-sm font-semibold text-rose-600 leading-relaxed">
              Chưa cấu hình kết nối hệ thống, vui lòng liên hệ quản trị viên
            </p>
          </div>
          <div className="text-[11px] text-slate-400 bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono">
            Vui lòng khai báo biến môi trường <span className="text-indigo-600 font-bold">VITE_APPS_SCRIPT_URL</span> trên Vercel.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] font-sans antialiased text-slate-800 pb-16">
      
      {/* HEADER BAR */}
      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-10 shadow-sm/50">
        <div className="max-w-4xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3 select-none">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-emerald-600 flex items-center justify-center text-white font-bold shadow-md shadow-indigo-200">
              <School className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                Hệ thống Nhập liệu Giáo viên
                <span className="text-[10px] bg-indigo-50 text-indigo-700 font-semibold px-2 py-0.5 rounded-full border border-indigo-100">
                  v1.2.0
                </span>
              </h1>
              <p className="text-xs text-slate-500 font-medium">Báo cáo trình độ chuyên môn khối THCS & THPT</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Connection Switcher */}
            <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 border border-emerald-100 rounded-xl text-emerald-700 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Đồng bộ Google Sheets</span>
              {spreadsheetId && (
                <>
                  <span className="text-slate-300">|</span>
                  <a 
                    href={`https://docs.google.com/spreadsheets/d/${spreadsheetId}`} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="text-emerald-700 hover:text-emerald-950 underline flex items-center gap-1 font-bold"
                  >
                    <Database className="w-3 h-3" />
                    Mở Sheets
                  </a>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-2xl mx-auto px-4 mt-8">
        <div className="space-y-6">
          
          <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden transition-all duration-200">
            
            {/* Tab Header decor */}
            <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-emerald-500 to-teal-500" />
            
            <div className="p-6 md:p-8">
              <div className="flex justify-between items-start mb-6 border-b border-slate-100 pb-4">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900">Biểu mẫu Nhập liệu Giáo viên</h2>
                  <p className="text-xs text-slate-400 mt-1">Cập nhật thông tin trình độ của giáo viên vào kho cơ sở dữ liệu</p>
                </div>
              </div>

              {/* Submit Feedback */}
              {submissionStatus === 'success' && (
                <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-sm">Gửi báo cáo thành công!</h4>
                    <p className="text-xs text-emerald-700 mt-1">{successInfo}</p>
                  </div>
                </div>
              )}

              {formValidationError && (
                <div className="mb-6 p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-rose-600 mt-0.5 flex-shrink-0" />
                  <p className="text-xs font-semibold">{formValidationError}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* SELECT XÃ / PHƯỜNG */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-indigo-500" />
                    <span>Chọn Xã / Phường / Thị trấn</span>
                    <span className="text-rose-500 font-bold">*</span>
                  </label>
                  <div className="relative">
                    <select
                      id="xaPhuong"
                      value={selectedXaPhuong}
                      onChange={(e) => {
                        setSelectedXaPhuong(e.target.value);
                        setSelectedSchoolName(''); // Reset trường khi đổi xã phường
                      }}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 font-medium text-sm transition-all duration-200 cursor-pointer appearance-none"
                    >
                      <option value="">-- Chọn Xã/Phường từ danh sách --</option>
                      {listXaPhuong.map((xa, index) => (
                        <option key={index} value={xa}>{xa}</option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>
                </div>

                {/* SELECT TÊN TRƯỜNG */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                    <School className="w-4 h-4 text-indigo-500" />
                    <span>Chọn Tên Trường Học</span>
                    <span className="text-rose-500 font-bold">*</span>
                  </label>
                  
                  <div className="relative">
                    <select
                      id="tenTruong"
                      value={selectedSchoolName}
                      onChange={(e) => setSelectedSchoolName(e.target.value)}
                      disabled={!selectedXaPhuong}
                      className={`w-full px-4 py-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 font-medium text-sm transition-all duration-200 cursor-pointer appearance-none ${
                        !selectedXaPhuong 
                          ? 'bg-slate-100 border-slate-200 text-slate-400' 
                          : 'bg-slate-50 border-slate-200 focus:bg-white'
                      }`}
                    >
                      <option value="">
                        {!selectedXaPhuong 
                          ? "Vui lòng chọn Xã/Phường trước..." 
                          : `-- Chọn Trường tại ${selectedXaPhuong} --`}
                      </option>
                      {filteredSchools.map((school, index) => (
                        <option key={index} value={school.tenTruong}>
                          {school.tenTruong}
                        </option>
                      ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Badge Cấp Báo Cáo - Hiển thị tự động sau khi chọn trường */}
                  {currentSchoolObject && (
                    <div className="flex items-center gap-2 mt-2 pl-1 animate-fadeIn">
                      <span className="text-[11px] text-slate-500">Báo cáo phân hạng:</span>
                      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-bold rounded-full ${
                        currentSchoolObject.capBaoCao === "CAP THCS" 
                          ? "bg-teal-50 text-teal-700 border border-teal-200/50" 
                          : "bg-indigo-50 text-indigo-750 border border-indigo-200/50"
                      }`}>
                        <Database className="w-3 h-3" />
                        {currentSchoolObject.capBaoCao === "CAP THCS" ? "BẬC THCS (Tab CAP THCS)" : "BẬC THPT (Tab CAP THPT)"}
                      </span>
                    </div>
                  )}
                </div>

                <div className="h-px bg-slate-100" />

                {/* FORM NHẬP THÔNG TIN GIÁO VIÊN */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider pl-1 font-mono">Thông tin Giáo viên mới</h3>

                  {/* Họ và tên GV */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      <span>Họ và Tên giáo viên</span>
                      <span className="text-rose-500 font-bold">*</span>
                    </label>
                    <input
                      id="hoTenGV"
                      type="text"
                      value={hoTenGV}
                      onChange={(e) => setHoTenGV(e.target.value)}
                      placeholder="Ví dụ: Nguyễn Văn A"
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 text-sm transition-all duration-200 font-medium"
                    />
                  </div>

                  {/* Chuyên môn Checkboxes */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5 text-slate-500" />
                      <span>Học vị / Trình độ chuyên môn (Đánh dấu "X" vào cột)</span>
                    </label>
                    
                    <div className="grid grid-cols-3 gap-3">
                      
                      {/* Đại học */}
                      <div 
                        onClick={() => setDaiHoc(!daiHoc)}
                        className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                          daiHoc 
                            ? 'bg-emerald-50/60 border-emerald-300 text-emerald-900 shadow-sm/50 font-bold' 
                            : 'bg-slate-50/60 hover:bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="text-xs">Đại học</span>
                          <span className="text-[10px] text-slate-400 font-normal">Cột Đại Học</span>
                        </div>
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                          daiHoc ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300'
                        }`}>
                          {daiHoc && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>

                      {/* Thạc sĩ */}
                      <div 
                        onClick={() => setThacSi(!thacSi)}
                        className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                          thacSi 
                            ? 'bg-emerald-50/60 border-emerald-300 text-emerald-900 shadow-sm/50 font-bold' 
                            : 'bg-slate-50/60 hover:bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="text-xs">Thạc sĩ</span>
                          <span className="text-[10px] text-slate-400 font-normal">Cột Thạc Sĩ</span>
                        </div>
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                          thacSi ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300'
                        }`}>
                          {thacSi && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>

                      {/* Tiến sĩ */}
                      <div 
                        onClick={() => setTienSi(!tienSi)}
                        className={`flex items-center justify-between p-3.5 rounded-xl border transition-all duration-200 cursor-pointer ${
                          tienSi 
                            ? 'bg-emerald-50/60 border-emerald-300 text-emerald-900 shadow-sm/50 font-bold' 
                            : 'bg-slate-50/60 hover:bg-slate-50 border-slate-200 text-slate-500'
                        }`}
                      >
                        <div className="flex flex-col">
                          <span className="text-xs">Tiến sĩ</span>
                          <span className="text-[10px] text-slate-400 font-normal">Cột Tiến Sĩ</span>
                        </div>
                        <div className={`w-5 h-5 rounded-md flex items-center justify-center border transition-all ${
                          tienSi ? 'bg-emerald-600 border-emerald-600 text-white' : 'bg-white border-slate-300'
                        }`}>
                          {tienSi && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* Ghi chú thừa thiếu */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-slate-500" />
                      <span>Ghi chú thừa/thiếu thiết bị hoặc biên chế</span>
                    </label>
                    <input
                      id="ghiChu"
                      type="text"
                      value={ghiChu}
                      onChange={(e) => setGhiChu(e.target.value)}
                      placeholder="Nhập ghi chú thêm nếu có..."
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 text-slate-800 text-sm transition-all duration-200 font-medium"
                    />
                  </div>

                </div>

                <div className="h-px bg-slate-100" />

                {/* FORM ACTIONS */}
                <div className="flex items-center justify-between gap-4 pt-2">
                  <button
                    type="button"
                    onClick={handleResetForm}
                    className="px-5 py-2.5 border border-slate-200 text-slate-500 hover:text-slate-800 bg-white hover:bg-slate-50 rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Làm mới Form
                  </button>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={`px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition-all duration-200 flex items-center gap-2 shadow-md shadow-indigo-100 hover:shadow-indigo-200 cursor-pointer ${
                      isSubmitting ? 'opacity-80 cursor-not-allowed' : ''
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Đang thực hiện gửi...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Gửi Báo Cáo</span>
                      </>
                    )}
                  </button>
                </div>

              </form>

            </div>
          </div>

        </div>
      </main>

    </div>
  );
}
