# Hướng dẫn thử nghiệm cho PO · PO test guide (D207)

Thử mọi tính năng mới trên **8 doanh nghiệp [SAMPLE]** (D187) — không đụng vào trang thật.
Test every new feature on the **8 [SAMPLE] businesses** (D187) — real listings are never touched.

> Dữ liệu mẫu (migration `0044_sample_test_content.sql`) đã có sẵn: mọi chữ đều ghi **[MẪU]** / "Dữ liệu mẫu".
> Khách hàng **không bao giờ** thấy doanh nghiệp mẫu (không có trong danh sách, bản đồ, gợi ý, quảng cáo).
> Ready-made demo content is published by migration 0044; every text says **[MẪU]**. Customers never see samples.

Ảnh tham khảo · Reference screenshots: canvas boards **Built-A**, **Built-B**, **Built-C**.

## 0. Chuẩn bị · Setup

| | Hồ sơ trình duyệt · Browser profile | Tài khoản · Account |
| --- | --- | --- |
| **A** | Chủ studio · Studio owner | tài khoản K's của bạn có quyền Admin |
| **B** | Khách · Customer | một email khác (đăng ký mới nếu cần) |

Mở 2 hồ sơ Chrome riêng (hoặc 1 cửa sổ thường + 1 cửa sổ ẩn danh), đăng nhập A và B.
Use two separate browser profiles (or normal + incognito) signed in as A and B.

> ⚠️ **Vì sao B cũng phải được mời?** Doanh nghiệp mẫu chỉ nhóm thử nghiệm và nhân viên K's đặt được (luật 3 —
> khách thật không bao giờ thấy mẫu). Vì vậy B được mời làm **quản lý (manager)** của studio mẫu, rồi đặt chỗ
> như một khách hàng. **Why B is invited too:** only a sample's test team and K's staff can book a sample, so B joins as
> a *manager* and then books like a customer.

Dữ liệu sẵn có trên **[SAMPLE] Studio Pilates thử nghiệm** (`sample-pilates-studio`):

| Lớp · Class | Giá · Price | Giờ hằng tuần · Weekly times | Cách đặt · Booking |
| --- | --- | --- | --- |
| [MẪU] Mat Pilates nhóm · Gửi yêu cầu | 250.000₫ | T2 18:00 · T4 18:00 · T7 09:00 | Yêu cầu · trả tại studio (8 chỗ) |
| [MẪU] Reformer nhóm nhỏ · Đặt ngay | 450.000₫ | T3 07:00 · T5 07:00 · T7 10:00 | Đặt ngay · trả tại studio (4 chỗ) |
| [MẪU] Reformer trả trước · Đặt ngay | 450.000₫ | T3 18:30 · T6 18:30 · CN 09:00 | Đặt ngay · trả đủ qua VietQR (4 chỗ) |
| [MẪU] Buổi tập thử Reformer (trial) | 200.000₫ | T4 10:00 · T7 14:00 | Yêu cầu · trả tại studio (1 chỗ) |
| [MẪU] Gói 10 buổi Reformer (package) | 4.000.000₫ | — | Mua tại studio (không có link) |

- **Ưu đãi lần đầu · First-visit offer:** 45.000₫ thay vì 450.000₫ (−90 %, đúng mức trần 90 %) trên lớp "Reformer trả trước", 3 suất/tuần, 180 ngày.
- **Tài khoản nhận tiền (VietQR) mẫu:** Vietcombank (970436) · số TK `000000000000` · tên `MAU KHONG CO THAT`.
  Đây là tài khoản **không có thật** — chuyển khoản sẽ bị ngân hàng từ chối. Muốn thử chuyển tiền thật, hãy nhập
  tài khoản thử của bạn ở thẻ "Tài khoản nhận tiền (VietQR)". *Fake account; type your own test account to try a real transfer.*
- 7 mẫu còn lại (nhà hàng, bar, spa, gội đầu, nail, cửa hàng, pickleball): giờ mở cửa, 2–3 món/dịch vụ có giá mẫu, 2 câu Hỏi đáp.
- Ảnh: chưa có (hiện hình minh hoạ mặc định) — bạn tự tải ảnh thử ở bước 2.
- Quảng cáo: **không bật** (giá + tài khoản K's là quyết định của PO). Mẫu không bao giờ được quảng cáo.
- Nếu một mẫu đã có bản nháp / trang do bạn tự làm trước đó, migration **giữ nguyên** mẫu đó (không ghi đè).
  *A sample you had already edited is left as it was.*

## 1. Mời chính mình · Invite yourself

1. **A** → **Admin → Partners → Invite partner**. Chọn `[SAMPLE] Studio Pilates thử nghiệm`, nhập email của **A**, vai trò **owner**, ghi chú "PO test". Gửi.
   - [ ] Có link mời / You get an invitation link.
2. **A** mở link mời → chấp nhận.
   - [ ] Studio mẫu hiện trong **Đối tác / Partner** (`/partner`).
3. **A** mời tiếp email của **B**, vai trò **manager**. **B** mở link → chấp nhận.
   - [ ] B thấy studio mẫu trong `/partner`.

## 2. Trình chỉnh sửa, ảnh, Hỏi đáp · Editor, photos, Q&A

1. **A** → `/partner` → studio mẫu → **Trang công khai**.
   - [ ] Thấy giờ mở cửa, 5 mục (3 lớp, 1 buổi thử, 1 gói), thông tin studio, 6 câu Hỏi đáp — đều ghi [MẪU].
2. Tải 1–2 ảnh thử (ảnh đầu = ảnh bìa). Thêm ảnh cho một lớp.
   - [ ] Ảnh hiện trong bản xem trước. *Photos show in the preview.*
3. **Hỏi đáp**: sửa một câu trả lời, thêm một câu hỏi riêng.
   - [ ] Câu chưa trả lời không hiện cho khách. *Unanswered questions stay hidden.*
4. Lặp lại nhanh với 1–2 mẫu khác (vd. nail, spa) để xem trình chỉnh sửa theo loại hình.
   - [ ] Mỗi loại có dữ liệu mẫu để xem. *Each type has something to look at.*

## 3. Xuất bản · Publish

1. **A** → **Xuất bản / Publish**.
   - [ ] Đăng thành công, không báo thiếu mục nào (gói không cần link khi lớp đặt trên K's).
2. Mở trang mẫu `/partner/sample/?id=sample-pilates-studio`.
   - [ ] Trang hiện ảnh mới, nhãn [SAMPLE].
3. Đăng xuất (hoặc cửa sổ ẩn danh chưa đăng nhập), tìm "Pilates" trong **Nearby / danh sách**.
   - [ ] **Không** thấy studio mẫu. *A guest never sees the sample.*

## 4. Yêu cầu đặt chỗ → Xác nhận / Đề xuất / Từ chối · Booking request

1. **B** mở trang studio mẫu → lớp **[MẪU] Mat Pilates nhóm · Gửi yêu cầu** → chọn giờ → **Gửi yêu cầu**.
   - [ ] "Đã gửi yêu cầu KS-xxxxx"; trong **Đặt chỗ của tôi** trạng thái "Chờ studio xác nhận".
2. **A** → studio mẫu → tab **Đặt chỗ** (chấm đỏ "1 mới") → **Xác nhận**.
   - [ ] B thấy "Đã xác nhận".
3. B gửi yêu cầu thứ hai (giờ khác) → A bấm **Đề xuất giờ khác** → chọn giờ → **Gửi đề xuất**.
   - [ ] B thấy "Studio đề xuất giờ khác" → **Đồng ý giờ mới** → "Đã xác nhận".
4. B gửi yêu cầu thứ ba (buổi tập thử) → A bấm **Từ chối** (kèm lời nhắn).
   - [ ] B thấy "Studio từ chối" và lời nhắn.

## 5. Đặt ngay · trả tại studio · Book now, pay at the studio

1. **B** → **[MẪU] Reformer nhóm nhỏ · Đặt ngay** → chọn giờ ("còn 4") → **Đặt ngay**.
   - [ ] "Đã đặt KS-xxxxx · Đặt ngay đã xác nhận. Thanh toán tại studio." Không cần A trả lời.
   - [ ] A thấy lượt đặt trong **Sắp tới**; số chỗ còn lại giảm 1.

## 6. Đặt ngay · trả trước → VietQR → "Đã nhận tiền" · Book now with prepay

1. **B** → **[MẪU] Reformer trả trước · Đặt ngay** → chọn giờ → **Giữ chỗ & thanh toán**.
   - [ ] "Đang giữ chỗ KS-xxxxx" → **Thanh toán ngay** mở màn hình VietQR: Vietcombank, `000000000000`,
     `MAU KHONG CO THAT`, số tiền 450.000₫, nội dung = mã đặt chỗ (không dấu gạch), đồng hồ đếm 15 phút.
   - [ ] (Không quét để chuyển — tài khoản mẫu không có thật.) B bấm **Tôi đã chuyển khoản**.
2. **A** → **Đặt chỗ** → lượt đặt "Đang giữ chỗ · chờ thanh toán" → **Đã nhận tiền**.
   - [ ] B thấy "Đã xác nhận".

## 7. Ưu đãi lần đầu (−90 %, mỗi khách 1 lần) · First-visit offer

1. **B** → lớp **Reformer trả trước** → chọn **Ưu đãi lần đầu**.
   - [ ] Giá 45.000₫ thay vì 450.000₫ (−90 %), chỉ 1 người, luôn trả trước.
2. Giữ chỗ → màn hình VietQR 45.000₫ → A bấm **Đã nhận tiền**.
   - [ ] "Đã xác nhận".
3. B thử lấy ưu đãi lần nữa.
   - [ ] Không được — ưu đãi chỉ 1 lần mỗi khách. *Once per customer.*
4. (Tuỳ chọn) A thử đặt giá ưu đãi 40.000₫ (−91 %).
   - [ ] Bị từ chối: vượt mức trần 90 %.

## 8. Hủy · Cancel

1. **B** → **Đặt chỗ của tôi** → một lượt đã xác nhận → **Hủy đặt chỗ**.
   - [ ] Trạng thái "Bạn đã hủy"; nếu quá hạn hủy miễn phí (12 giờ), có cảnh báo hủy muộn.
   - [ ] Chỗ được nhả: A thấy số chỗ trống tăng lại.

## 9. Hết hạn · Expiry

1. **B** giữ chỗ lớp trả trước nhưng **không** để A bấm "Đã nhận tiền". Đợi hơn 15 phút, tải lại.
   - [ ] Trạng thái "Hết hạn"; chỗ được nhả.
2. (Tuỳ chọn) A bấm **Đã nhận tiền** cho lượt đã hết hạn — chỉ được khi lớp còn chỗ.
3. Một yêu cầu (bước 4) không được trả lời trong 12 giờ cũng tự hết hạn.

## 10. Đã đến → Hộ chiếu · Attended → Passport

1. Khi buổi học sắp bắt đầu, **A** → **Đặt chỗ → Hôm nay** → **Đã đến** (hoặc **Không đến**).
   - [ ] Trạng thái đổi sang "Đã đến".
   - [ ] **Hộ chiếu của B không có tem** — đúng thiết kế: doanh nghiệp mẫu **không bao giờ** đóng tem Hộ chiếu.
     *Samples never stamp the Passport, by design.*

## 11. Tự xác nhận khi tiền về (SePay) · Auto-confirm card

1. **A** → **Đặt chỗ** → thẻ **Tự xác nhận khi tiền về**.
   - [ ] Thẻ hiện hướng dẫn SePay + phí do studio trả SePay. Nút "Đã nhận tiền" vẫn dùng được.
   - [ ] Không thử bật với tài khoản mẫu: SePay cần tài khoản ngân hàng thật của studio (dùng tài khoản thử của bạn).

## 12. Quảng cáo · Promotion tab

1. **A** → studio mẫu → tab **Quảng cáo**.
   - [ ] Khi Admin chưa đặt giá, tab ẩn / báo chưa mở. *Hidden until prices are set.*
   - [ ] Kể cả khi đã bật quảng cáo, doanh nghiệp mẫu **không bao giờ** hiện là "Quảng cáo" hay "Gợi ý tuần này".

## Ghi lại kết quả · Record results

Ghi lỗi kèm ảnh chụp và mã đặt chỗ (KS-xxxxx) vào `docs/QA_REPORT.md` hoặc gửi cho Codex/Claude Code.
Để làm lại từ đầu, nhờ kỹ sư xoá bản nháp/trang của mẫu rồi chạy lại `select partner_ensure_sample_content();`
(chỉ dùng service-role, không có trong giao diện). *To reset, an engineer deletes the sample's draft/page and re-runs the seed function.*
