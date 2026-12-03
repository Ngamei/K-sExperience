/**
 * D196 · NAPAS 247 member banks a studio can receive a VietQR transfer into (bank BIN = the 6-digit NAPAS acquirer
 * id that goes in the VietQR payload). Source: the VietQR bank list bundled in the open-source vietqr-node library,
 * https://github.com/vietqr/vietqr-node/blob/main/lib/banks.json (fetched 03/12/2026; entries with
 * transferSupported = 1; e-wallets left out). See docs/DATA_SOURCES.md. Re-check against https://api.vietqr.io/v2/banks
 * when that host is reachable.
 */
export interface Bank { bin: string; short: string; name: string }

export const BANKS: Bank[] = [
  { bin: "970436", short: "Vietcombank", name: "Ngân hàng TMCP Ngoại Thương Việt Nam" },
  { bin: "970415", short: "VietinBank", name: "Ngân hàng TMCP Công thương Việt Nam" },
  { bin: "970418", short: "BIDV", name: "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam" },
  { bin: "970405", short: "Agribank", name: "Ngân hàng Nông nghiệp và Phát triển Nông thôn Việt Nam" },
  { bin: "970407", short: "Techcombank", name: "Ngân hàng TMCP Kỹ thương Việt Nam" },
  { bin: "970422", short: "MBBank", name: "Ngân hàng TMCP Quân đội" },
  { bin: "970416", short: "ACB", name: "Ngân hàng TMCP Á Châu" },
  { bin: "970432", short: "VPBank", name: "Ngân hàng TMCP Việt Nam Thịnh Vượng" },
  { bin: "970423", short: "TPBank", name: "Ngân hàng TMCP Tiên Phong" },
  { bin: "970403", short: "Sacombank", name: "Ngân hàng TMCP Sài Gòn Thương Tín" },
  { bin: "970437", short: "HDBank", name: "Ngân hàng TMCP Phát triển Thành phố Hồ Chí Minh" },
  { bin: "970441", short: "VIB", name: "Ngân hàng TMCP Quốc tế Việt Nam" },
  { bin: "970443", short: "SHB", name: "Ngân hàng TMCP Sài Gòn - Hà Nội" },
  { bin: "970448", short: "OCB", name: "Ngân hàng TMCP Phương Đông" },
  { bin: "970431", short: "Eximbank", name: "Ngân hàng TMCP Xuất Nhập khẩu Việt Nam" },
  { bin: "970426", short: "MSB", name: "Ngân hàng TMCP Hàng Hải" },
  { bin: "970454", short: "VietCapitalBank", name: "Ngân hàng TMCP Bản Việt" },
  { bin: "970429", short: "SCB", name: "Ngân hàng TMCP Sài Gòn" },
  { bin: "970440", short: "SeABank", name: "Ngân hàng TMCP Đông Nam Á" },
  { bin: "970449", short: "LPBank", name: "Ngân hàng TMCP Lộc Phát Việt Nam" },
  { bin: "970428", short: "NamABank", name: "Ngân hàng TMCP Nam Á" },
  { bin: "970409", short: "BacABank", name: "Ngân hàng TMCP Bắc Á" },
  { bin: "970425", short: "ABBANK", name: "Ngân hàng TMCP An Bình" },
  { bin: "970433", short: "VietBank", name: "Ngân hàng TMCP Việt Nam Thương Tín" },
  { bin: "970438", short: "BaoVietBank", name: "Ngân hàng TMCP Bảo Việt" },
  { bin: "970412", short: "PVcomBank", name: "Ngân hàng TMCP Đại Chúng Việt Nam" },
  { bin: "970452", short: "KienLongBank", name: "Ngân hàng TMCP Kiên Long" },
  { bin: "970419", short: "NCB", name: "Ngân hàng TMCP Quốc Dân" },
  { bin: "970430", short: "PGBank", name: "Ngân hàng TMCP Thịnh vượng và Phát triển" },
  { bin: "970400", short: "SaigonBank", name: "Ngân hàng TMCP Sài Gòn Công Thương" },
  { bin: "970427", short: "VietABank", name: "Ngân hàng TMCP Việt Á" },
  { bin: "970446", short: "COOPBANK", name: "Ngân hàng Hợp tác xã Việt Nam" },
  { bin: "970414", short: "MBV", name: "Ngân hàng TNHH MTV Việt Nam Hiện Đại" },
  { bin: "970444", short: "CBBank", name: "Ngân hàng TM TNHH MTV Ngoại thương Công nghệ số (Vietcombank Neo)" },
  { bin: "546034", short: "CAKE", name: "Ngân hàng số CAKE by VPBank" },
  { bin: "546035", short: "Ubank", name: "Ngân hàng số Ubank by VPBank" },
  { bin: "963388", short: "Timo", name: "Ngân hàng số Timo by Ban Viet Bank" },
  { bin: "970424", short: "ShinhanBank", name: "Ngân hàng TNHH MTV Shinhan Việt Nam" },
  { bin: "970457", short: "Woori", name: "Ngân hàng TNHH MTV Woori Việt Nam" },
  { bin: "422589", short: "CIMB", name: "Ngân hàng TNHH MTV CIMB Việt Nam" },
  { bin: "970434", short: "IndovinaBank", name: "Ngân hàng TNHH Indovina" },
  { bin: "668888", short: "KBank", name: "Ngân hàng Đại chúng TNHH Kasikornbank" },
  { bin: "970462", short: "KookminHN", name: "Ngân hàng Kookmin - Chi nhánh Hà Nội" },
  { bin: "970463", short: "KookminHCM", name: "Ngân hàng Kookmin - Chi nhánh Thành phố Hồ Chí Minh" },
];

export const bankByBin = (bin: string | null | undefined) => BANKS.find((b) => b.bin === bin);
