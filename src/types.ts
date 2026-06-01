/**
 * types.ts - Định nghĩa kiểu dữ liệu cho ứng dụng nhập liệu giáo dục
 */

export interface School {
  xaPhuong: string;
  tenTruong: string;
  capBaoCao: 'CAP THCS' | 'CAP THPT' | string;
}

export interface TeacherSubmission {
  id: string; // ID duy nhất lưu ở phía React (ví dụ: uuid hoặc timestamp)
  timestamp: string; // Thời gian nộp (dd/mm/yyyy hh:mm:ss)
  xaPhuong: string;
  tenTruong: string;
  capBaoCao: 'CAP THCS' | 'CAP THPT' | string;
  hoTenGV: string;
  tienSi: boolean; // Tiến sĩ
  thacSi: boolean; // Thạc sĩ
  daiHoc: boolean; // Đại học
  ghiChu: string; // Ghi chú thừa thiếu
  status: 'simulated' | 'submitted' | 'pending'; // Trạng thái đồng bộ
}
