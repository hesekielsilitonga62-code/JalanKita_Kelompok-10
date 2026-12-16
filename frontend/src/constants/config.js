export const defaultCfg = {
  radiusGabung: 25,
  targetDetik: 60,
  batasLapor: 5,
  jendelaMenit: 10,
  retensiHari: 30,
};

export const reasons = [
  "A1 · Lokasi dan kerusakan sesuai",
  "A2 · Bukti tidak menunjukkan kerusakan",
  "A3 · Foto mengandung data sensitif",
  "A4 · Perlu pemeriksaan tambahan",
  "A5 · Perbaikan tercatat selesai",
  "A6 · Informasi tidak dapat diverifikasi",
];

export const categories = [
  "Jalan berlubang",
  "Aspal amblas",
  "Lampu jalan mati",
  "Rambu lalu lintas rusak",
  "Tiang bengkok / miring",
  "Tiang roboh",
  "Rambu hilang / terhalang",
  "Lampu lalu lintas rusak",
  "Pembatas jalan rusak",
  "Trotoar rusak",
];

export const categoryIcons = [
  "road",
  "road",
  "lamp",
  "sign",
  "pole",
  "pole",
  "sign",
  "light",
  "barrier",
  "road",
];

export const catIcon = (c) => categoryIcons[categories.indexOf(c)] || "alert";

export const categoryGroups = [
  {
    title: "Kondisi jalan & trotoar",
    ico: "road",
    indices: [0, 1, 9],
    desc: "Lubang, aspal amblas, dan trotoar rusak.",
  },
  {
    title: "Tiang & penerangan",
    ico: "pole",
    indices: [4, 5, 2],
    desc: "Tiang bengkok, tiang roboh, dan lampu jalan mati.",
  },
  {
    title: "Rambu & fasilitas lalu lintas",
    ico: "sign",
    indices: [3, 6, 7, 8],
    desc: "Rambu, lampu lalu lintas, dan pembatas jalan.",
  },
];

export const severityLabels = { low: "Rendah", medium: "Sedang", high: "Tinggi" };

export const statusLabels = {
  wait: "Menunggu verifikasi",
  verified: "Terverifikasi",
  fixed: "Diperbaiki",
  rejected: "Ditolak",
  quarantine: "Karantina",
};

export const statusColors = {
  wait: "#e6a22d",
  verified: "#2a7a9f",
  fixed: "#21885b",
  rejected: "#7b8283",
  quarantine: "#8d608d",
};
