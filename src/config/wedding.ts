/**
 * TOÀN BỘ nội dung + theme của thiệp. Đổi file này (và ảnh) để dùng cho đám cưới khác.
 * Dữ liệu trích từ thiệp giấy. Mục đánh dấu TODO cần chủ thiệp xác nhận.
 */

export interface Person {
  name: string; // tên hiển thị
  fullName: string; // họ tên đầy đủ (TODO: xác nhận)
  role: "Cô dâu" | "Chú rể";
}

export interface Family {
  father: string;
  mother: string;
  address: string;
}

export interface WeddingEvent {
  id: string;
  title: string;
  time: string; // HH:mm
  weekday: string;
  date: string; // dd/MM/yyyy
  lunar: string;
  venue: string;
  address: string;
  mapQuery: string; // dùng cho Google Maps
  note?: string;
}

export const wedding = {
  siteTitle: "Thiệp cưới Khánh Ly & Duy Hân",
  ogDescription: "Trân trọng kính mời bạn đến dự lễ Vu Quy của Khánh Ly & Duy Hân.",
  monogram: "H L",

  bride: { name: "Khánh Ly", fullName: "Phạm Thị Khánh Ly", role: "Cô dâu" } as Person,
  groom: { name: "Duy Hân", fullName: "Phạm Duy Hân", role: "Chú rể" } as Person,

  families: {
    bride: {
      father: "Ông Phạm Văn Hưng",
      mother: "Bà Phạm Thị Đồng",
      address: "Thôn Trà Hạ, Hải Hưng, Ninh Bình",
    } as Family,
    groom: {
      father: "Ông Phạm Văn Hoan",
      mother: "Bà Vũ Thị Xuyến",
      address: "Thôn Hà Nam, Hải Hưng, Ninh Bình",
    } as Family,
  },

  invitationLine: "Tới dự bữa cơm thân mật mừng lễ Vu Quy chung vui cùng gia đình chúng tôi",
  closingLine: "Sự hiện diện của Quý vị là niềm vinh hạnh cho gia đình chúng tôi!",

  events: [
    {
      id: "tiec",
      title: "Tiệc mừng",
      time: "10:00",
      weekday: "Chủ nhật",
      date: "03/01/2027",
      lunar: "26 tháng 11 năm Bính Ngọ",
      venue: "Tại gia đình nhà gái",
      address: "Thôn Trà Hạ, Hải Hưng, Ninh Bình",
      mapQuery: "Thôn Trà Hạ, Hải Hưng, Ninh Bình",
      note: "Xóm Thức Tối – Hải Thanh cũ", // TODO: chữ in nhỏ, xác nhận lại
    },
    {
      id: "vuquy",
      title: "Lễ Vu Quy",
      time: "13:05",
      weekday: "Chủ nhật",
      date: "03/01/2027",
      lunar: "26 tháng 11 năm Bính Ngọ",
      venue: "Tại gia đình nhà gái",
      address: "Thôn Trà Hạ, Hải Hưng, Ninh Bình",
      mapQuery: "Thôn Trà Hạ, Hải Hưng, Ninh Bình",
    },
  ] as WeddingEvent[],

  // Đếm ngược tới lễ chính (giờ Việt Nam, UTC+7)
  mainEventISO: "2027-01-03T13:05:00+07:00",

  // TODO: thay bằng câu chuyện thật của hai bạn
  story: [
    { when: "Lần đầu gặp gỡ", title: "Chúng mình biết nhau", text: "Một buổi gặp tình cờ, nhưng đủ để nhớ mãi." },
    { when: "Yêu nhau", title: "Cùng nhau đi qua những ngày bình yên", text: "Những chuyến đi, những bữa cơm và rất nhiều tiếng cười." },
    { when: "Cầu hôn", title: "Một lời hứa", text: "Và câu trả lời là \"Đồng ý\"." },
    { when: "03/01/2027", title: "Về chung một nhà", text: "Chúng mình rất vui khi có bạn cùng chứng kiến ngày đặc biệt này." },
  ] as { when: string; title: string; text: string }[],

  // Nhạc nền: đặt file vào public/music.mp3 (nên < 2MB, ~64-96kbps). Thiếu file thì nút nhạc tự ẩn.
  music: { src: "/music.mp3", title: "Nhạc nền" },

  // Mừng cưới. TODO: điền thông tin thật + thay public/qr.webp bằng ảnh VietQR thật
  gift: {
    enabled: true,
    qrImage: "/qr.webp",
    bank: "Ngân hàng (TODO)",
    accountName: "TÊN CHỦ TÀI KHOẢN (TODO)",
    accountNumber: "0000000000",
  },

  /**
   * Theme tokens → CSS variables (xem src/lib/theme.ts).
   * Mặc định: nền trắng sữa + chữ/nút xanh rừng sâu. Các khối gắn class "on-dark"
   * (intro, Cô dâu & Chú rể, footer) đảo sang bộ `dark` bên dưới.
   */
  theme: {
    paper: "#faf8f2", // nền chính: trắng sữa
    mist: "#f0eee3", // nền phụ: kem nhạt
    sky: "#b7c9b6", // viền, họa tiết nhạt
    primary: "#1f4a36", // xanh rừng sâu (tiêu đề, nút)
    ink: "#15291f", // chữ chính
    muted: "#4d6455", // chữ phụ
    dark: {
      paper: "#0e2118",
      mist: "#153126",
      sky: "#78a88c",
      primary: "#e0f5e5", // mint rất sáng để chữ nổi trên nền xanh rừng
      ink: "#ffffff",
      muted: "#e6f0e9",
    },
    fontScript: "'Great Vibes', cursive",
    fontSerif: "'Cormorant Garamond', Georgia, serif",
  },
} as const;

export type Wedding = typeof wedding;
