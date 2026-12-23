-- Mỗi ngày một dòng cho mỗi loại lượt. Không lưu IP hay thông tin người xem.
CREATE TABLE IF NOT EXISTS luot (
  ngay date   NOT NULL,
  loai text   NOT NULL CHECK (loai IN ('visit', 'download')),
  so   bigint NOT NULL DEFAULT 0 CHECK (so >= 0),
  PRIMARY KEY (ngay, loai)
);
