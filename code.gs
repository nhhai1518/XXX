/**
 * Google Apps Script - code.gs
 * Chuyên gia Lập trình Full-stack: Hệ thống quản lý thông tin nhập liệu giáo dục
 * 
 * HƯỚNG DẪN TRIỂN KHAI:
 * 1. Truy cập https://script.google.com và tạo một dự án mới.
 * 2. Dán toàn bộ mã nguồn này vào tệp `Mã.gs` (hoặc `code.gs`).
 * 3. Tạo một Google Sheets mới (hoặc dùng Sheets hiện tại) và liên kết dự án.
 * 4. Nhấp "Triển khai" (Deploy) -> "Mới triển khai" (New deployment).
 * 5. Chọn loại cấu hình là "Ứng dụng web" (Web app).
 * 6. Để "Mọi người" (Anyone) có quyền truy cập, và chạy dưới danh nghĩa của bạn.
 * 7. Copy URL Ứng dụng Web đã triển khai và dán vào ô cấu hình trong ứng dụng React này.
 */

function doGet() {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    
    // Tự động khởi tạo dữ liệu mẫu nếu các tab chưa tồn tại giúp người dùng trải nghiệm ngay lập tức
    initializeSpreadsheet_(ss);
    
    const sheet = ss.getSheetByName("DM_TRUONG");
    const data = sheet.getDataRange().getValues();
    
    const schools = [];
    // Bỏ qua dòng tiêu đề thứ nhất (index 0)
    for (let i = 1; i < data.length; i++) {
      if (data[i][0] || data[i][1]) {
        schools.push({
          xaPhuong: data[i][0] ? data[i][0].toString().trim() : "",
          tenTruong: data[i][1] ? data[i][1].toString().trim() : "",
          capBaoCao: data[i][2] ? data[i][2].toString().trim() : ""
        });
      }
    }
    
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      data: schools
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function doPost(e) {
  try {
    let payload;
    
    // Hỗ trợ cả hai chế độ nhận dữ liệu (JSON raw hoặc URL encoded)
    if (e && e.postData && e.postData.contents) {
      try {
        payload = JSON.parse(e.postData.contents);
      } catch (err) {
        // Fallback sang parse query string nếu gửi dạng text thông thường
        payload = parseQueryString_(e.postData.contents);
      }
    } else if (e && e.parameter) {
      payload = e.parameter;
    } else {
      throw new Error("Không tìm thấy dữ liệu đầu vào");
    }
    
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    initializeSpreadsheet_(ss);
    
    const xaPhuong = payload.xaPhuong || payload["Xã/Phường"] || "";
    const tenTruong = payload.tenTruong || payload["Tên Trường"] || "";
    const capBaoCao = payload.capBaoCao || payload["Cấp báo cáo"] || "";
    const hoTenGV = payload.hoTenGV || payload["Ho_Ten_GV"] || "";
    const tienSi = payload.tienSi || payload["Tien_Si"] || "";
    const thacSi = payload.thacSi || payload["Thac_Si"] || "";
    const daiHoc = payload.daiHoc || payload["Dai_Hoc"] || "";
    const ghiChu = payload.ghiChu || payload["Ghi_Chu_Thua_Thieu"] || "";
    
    if (!tenTruong) {
      throw new Error("Tên trường là bắt buộc");
    }
    
    // Quyết định lưu vào tab nào dựa vào Cấp báo cáo
    let targetSheetName = "";
    const capUpper = capBaoCao.toString().toUpperCase();
    if (capUpper.indexOf("THPT") !== -1 || capUpper === "CAP THPT") {
      targetSheetName = "CAP THPT";
    } else {
      targetSheetName = "CAP THCS"; // Mặc định hoặc dành cho bậc THCS
    }
    
    const targetSheet = ss.getSheetByName(targetSheetName);
    if (!targetSheet) {
      throw new Error("Không thấy tab đích: " + targetSheetName);
    }
    
    // Tạo dấu thời gian theo giờ Việt Nam (GMT+7)
    const timestamp = Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd HH:mm:ss");
    
    // Xuất mảng dòng dữ liệu ghi vào đúng mục tiêu
    targetSheet.appendRow([
      timestamp,
      xaPhuong,
      tenTruong,
      hoTenGV,
      tienSi === "X" ? "X" : "",
      thacSi === "X" ? "X" : "",
      daiHoc === "X" ? "X" : "",
      ghiChu
    ]);
    
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Đã ghi nhận dữ liệu giáo viên thành công vào tab " + targetSheetName
    })).setMimeType(ContentService.MimeType.JSON);
    
  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Hàm khởi tạo và cấu trúc hóa bảng tính nếu là file mới hoàn toàn
 */
function initializeSpreadsheet_(ss) {
  // Tab Danh mục trường (DM_TRUONG)
  let dmSheet = ss.getSheetByName("DM_TRUONG");
  if (!dmSheet) {
    dmSheet = ss.insertSheet("DM_TRUONG");
    dmSheet.appendRow(["Xã/Phường", "Tên trường", "Cấp báo cáo"]);
    
    // Tạo sẵn một số dữ liệu mẫu ban đầu để tham khảo
    const defaultSchools = [
      ["Phường 1", "THCS Kim Hồng", "CAP THCS"],
      ["Phường 1", "THPT Chuyên Nguyễn Quang Diêu", "CAP THPT"],
      ["Phường An Thạnh", "THCS An Thạnh", "CAP THCS"],
      ["Phường Sa Đéc", "THPT Sa Đéc", "CAP THPT"],
      ["Xã Mỹ Quý", "THCS Mỹ Quý", "CAP THCS"],
      ["Huyện Tháp Mười", "THPT Tháp Mười", "CAP THPT"]
    ];
    for (var i = 0; i < defaultSchools.length; i++) {
      dmSheet.appendRow(defaultSchools[i]);
    }
  }
  
  // Tab báo cáo dành cho THCS
  let thcsSheet = ss.getSheetByName("CAP THCS");
  if (!thcsSheet) {
    thcsSheet = ss.insertSheet("CAP THCS");
    thcsSheet.appendRow([
      "Thời gian nộp", 
      "Xã/Phường", 
      "Tên Trường", 
      "Ho_Ten_GV", 
      "Tien_Si", 
      "Thac_Si", 
      "Dai_Hoc", 
      "Ghi_Chu_Thua_Thieu"
    ]);
  }
  
  // Tab báo cáo dành cho THPT
  let thptSheet = ss.getSheetByName("CAP THPT");
  if (!thptSheet) {
    thptSheet = ss.insertSheet("CAP THPT");
    thptSheet.appendRow([
      "Thời gian nộp", 
      "Xã/Phường", 
      "Tên Trường", 
      "Ho_Ten_GV", 
      "Tien_Si", 
      "Thac_Si", 
      "Dai_Hoc", 
      "Ghi_Chu_Thua_Thieu"
    ]);
  }
}

/**
 * Hàm phụ trợ parse query string
 */
function parseQueryString_(contents) {
  const result = {};
  try {
    const pairs = contents.split("&");
    for (let i = 0; i < pairs.length; i++) {
      const pair = pairs[i].split("=");
      const key = decodeURIComponent(pair[0]);
      const value = decodeURIComponent(pair[1] || "");
      result[key] = value;
    }
  } catch (e) {
    // Không parse được thì trả về object rỗng
  }
  return result;
}
