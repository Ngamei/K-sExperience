import type { Locale } from "./dict";

/** Business Profile Engine copy (EN / VI). Unknown values are always said plainly, never filled in. */
const en = {
  illustration: "Illustrative image · not this place", partnerPhotos: "Photos from the business", partnerPhotosNote: "Photos published by the business itself.", referenceImage: "Reference image", managed: "Managed by K's Experience from public sources",
  address: "Address", phone: "Phone", hours: "Hours", web: "Website & social",
  notPublished: "Not published yet", hoursUnknown: "Not published yet", openNow: "Open now", closedNow: "Closed now",
  call: "Call", noPhone: "No phone yet", directions: "Directions", save: "Save", saved: "Saved", share: "Share", copied: "Link copied",
  visited: "I've been here", visitedOn: "Visited · {d}",
  priceNotRecorded: "Price not recorded", unlockPrice: "Unlock price", premiumPrice: "Premium",
  infoUnavailable: "Not recorded yet", infoRestricted: "Included with {plan}", infoRestrictedUnlock: "Unlock this menu to see all prices", infoSignIn: "Sign in to unlock",
  noOfferings: "Nothing recorded for this place yet.", evidence: "Evidence", lastChecked: "Last checked",
  sources: "Sources", openingHours: "Opening hours", report: "Report incorrect information", claim: "Claim this business", soon: "Coming soon",
  partnerManaged: "Updated by the business", contactVerified: "Contact verified", fromBusiness: "From the business", sourceSystem: "K's Experience", sourceBusiness: "Business", bookVia: "Book via the business", walkIn: "Walk-ins welcome", zaloBook: "Book on Zalo", min: "min", addOn: "Add-on", inCatalogue: "See the dish in the catalogue",
  timezone: "Times in Ho Chi Minh City (GMT+7)", photo: "Photo", mapsPhotos: "See photos on Google Maps",
  photoKinds: { exterior: "Outside the venue", interior: "Inside the venue", signage: "The venue sign", "served-here": "Served at this venue" },
  // D184 Pilates studio page (Partner Portal)
  pilates: {
    classes: "Classes & packages", updated: "Published by the studio · {date}", trialKicker: "Trial for new customers", trial: "Trial class",
    classGroup: "Classes", packageGroup: "Packages", byAppointment: "By appointment", noTimes: "Times not published",
    timetable: "The studio's fixed weekly timetable, not free spots. Ask the studio to hold a place.",
    bookTrial: "Book the trial", book: "Book via the studio", ask: "Ask the studio", buy: "Buy via the studio", buyAtStudio: "Buy at the studio", zalo: "Ask on Zalo",
    perPerson: "/ person", perSession: "/ session", free: "Free", priceUnpublished: "Price not published",
    sessions: "{n} sessions", unlimited: "Unlimited sessions", validFor: "valid {n} months", validOne: "valid 1 month", forClass: "for {name}", forAll: "for all classes",
    perSessionApprox: "≈ {price}₫ / session", minutes: "{n} min", max: "max {n}",
    illustration: "Default illustration · the studio has not added a photo",
    researched: "Researched by K's from public sources",
    studio: "Studio", languages: "Languages", equipment: "Equipment", audience: "Classes for", amenities: "Amenities", bring: "What to bring",
    media: "Videos & photos", videos: "Videos", photos: "Photos", play: "Play video: {title}", mediaNote: "The studio's own videos and photos.",
  },
  // D191 Q&A (answers written by the business)
  qa: { title: "Q&A", note: "Answered by the business · shown as written", own: "Question from the business" },
  days: { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" },
};
const vi: typeof en = {
  illustration: "Ảnh minh họa · không phải nơi này", partnerPhotos: "Ảnh từ cơ sở", partnerPhotosNote: "Ảnh do chính cơ sở đăng.", referenceImage: "Ảnh tham khảo", managed: "Do K's Experience quản lý từ nguồn công khai",
  address: "Địa chỉ", phone: "Điện thoại", hours: "Giờ mở cửa", web: "Website & mạng xã hội",
  notPublished: "Chưa công bố", hoursUnknown: "Chưa công bố", openNow: "Đang mở cửa", closedNow: "Đang đóng cửa",
  call: "Gọi", noPhone: "Chưa có số", directions: "Chỉ đường", save: "Lưu", saved: "Đã lưu", share: "Chia sẻ", copied: "Đã sao chép liên kết",
  visited: "Tôi đã đến đây", visitedOn: "Đã đến · {d}",
  priceNotRecorded: "Chưa có giá", unlockPrice: "Mở khóa giá", premiumPrice: "Premium",
  infoUnavailable: "Chưa có dữ liệu", infoRestricted: "Có trong gói {plan}", infoRestrictedUnlock: "Mở khóa thực đơn để xem toàn bộ giá", infoSignIn: "Đăng nhập để mở khóa",
  noOfferings: "Chưa có thông tin nào cho nơi này.", evidence: "Bằng chứng", lastChecked: "Kiểm tra lần cuối",
  sources: "Nguồn", openingHours: "Giờ mở cửa", report: "Báo thông tin chưa đúng", claim: "Nhận quản lý cơ sở này", soon: "Sắp ra mắt",
  partnerManaged: "Cơ sở tự cập nhật", contactVerified: "Đã xác minh liên hệ", fromBusiness: "Từ cơ sở", sourceSystem: "Hệ thống", sourceBusiness: "Cơ sở", bookVia: "Đặt qua cơ sở", walkIn: "Nhận khách vãng lai", zaloBook: "Đặt qua Zalo", min: "phút", addOn: "Dịch vụ thêm", inCatalogue: "Xem món trong Danh mục",
  timezone: "Giờ TP. Hồ Chí Minh (GMT+7)", photo: "Ảnh", mapsPhotos: "Xem ảnh trên Google Maps",
  photoKinds: { exterior: "Bên ngoài cơ sở", interior: "Bên trong cơ sở", signage: "Biển hiệu", "served-here": "Phục vụ tại đây" },
  // D184 Trang studio Pilates (Partner Portal)
  pilates: {
    classes: "Lớp học & gói tập", updated: "Studio tự đăng · {date}", trialKicker: "Buổi tập thử cho khách mới", trial: "Buổi tập thử",
    classGroup: "Lớp học", packageGroup: "Gói tập", byAppointment: "Theo lịch hẹn", noTimes: "Chưa công bố giờ",
    timetable: "Lịch cố định studio công bố, không phải chỗ trống. Hỏi studio để giữ chỗ.",
    bookTrial: "Đặt buổi tập thử", book: "Đặt qua studio", ask: "Hỏi lịch qua studio", buy: "Mua qua studio", buyAtStudio: "Mua tại studio", zalo: "Hỏi qua Zalo",
    perPerson: "/ người", perSession: "/ buổi", free: "Miễn phí", priceUnpublished: "Giá chưa công bố",
    sessions: "{n} buổi", unlimited: "Không giới hạn buổi", validFor: "dùng trong {n} tháng", validOne: "dùng trong 1 tháng", forClass: "cho lớp {name}", forAll: "cho mọi lớp",
    perSessionApprox: "≈ {price}₫ / buổi", minutes: "{n} phút", max: "tối đa {n}",
    illustration: "Hình minh họa mặc định · studio chưa đăng ảnh",
    researched: "K’s thu thập từ nguồn công khai",
    studio: "Thông tin studio", languages: "Ngôn ngữ", equipment: "Thiết bị", audience: "Lớp dành cho", amenities: "Tiện ích", bring: "Cần mang theo",
    media: "Video & hình ảnh", videos: "Video", photos: "Hình ảnh", play: "Phát video: {title}", mediaNote: "Video và ảnh do chính studio đăng.",
  },
  // D191 Hỏi đáp (doanh nghiệp tự trả lời)
  qa: { title: "Hỏi đáp", note: "Doanh nghiệp tự trả lời · hiển thị đúng như đã viết", own: "Câu hỏi do doanh nghiệp đặt" },
  days: { mon: "T2", tue: "T3", wed: "T4", thu: "T5", fri: "T6", sat: "T7", sun: "CN" },
};
export type BusinessStrings = typeof en;
export const businessDict = (l: Locale): BusinessStrings => (l === "vi" ? vi : en);
