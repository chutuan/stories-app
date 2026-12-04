#!/usr/bin/env bash
# Tạo giọng đọc AI cho những chương VỪA được bấm nghe trong app mà chưa có MP3.
#
# Tuấn giao 17/11/2026: "thỉnh thoảng vào check những ai mới yêu cầu thì generate; ai yêu cầu
# 5 days ago thì bỏ qua". Đây là việc Tuấn vẫn làm tay ở admin/audio (nút "Tạo audio" từng
# chương), nên script làm y như nút đó: chỉ chương được bấm, mỗi chương một lần, qua hàng đợi.
#
#   tools/audio-requests/fulfill.sh --dry-run   # chỉ liệt kê, không tạo
#   tools/audio-requests/fulfill.sh             # tạo cho chương mới (tối đa MAX chương)
#
# "Mới" = lượt bấm gần nhất trong HOURS giờ (mặc định 72). Cũ hơn thì bỏ qua: người bấm đã đi.
# Chương audio_status=failed KHÔNG tự thử lại (job đã tự thử 2 lần) — chỉ báo ra để xem lỗi.
# Đọc mật khẩu DB từ .env trên server, không in ra.
set -euo pipefail

DRY=0
[ "${1:-}" = "--dry-run" ] && DRY=1
HOURS="${HOURS:-72}"
MAX="${MAX:-15}"

ssh -o BatchMode=yes -o ConnectTimeout=20 root@147.182.221.253 \
  "DRY=$DRY HOURS=$HOURS MAX=$MAX bash -s" <<'REMOTE'
set -euo pipefail
cd /var/www/stories/backend
export MYSQL_PWD="$(grep '^DB_PASSWORD=' .env | cut -d= -f2- | tr -d '"')"
U="$(grep '^DB_USERNAME=' .env | cut -d= -f2-)"
D="$(grep '^DB_DATABASE=' .env | cut -d= -f2-)"
q() { mysql -u"$U" "$D" -N -B -e "$1"; }

# Chương chưa có MP3, gộp lượt bấm theo chương.
BASE="select c.story_id, c.number, c.id, coalesce(c.audio_status,'-'), count(*), sum(r.clicks),
        max(r.updated_at), replace(left(s.title,60),'\t',' '), coalesce(left(c.audio_error,120),'')
      from chapter_audio_requests r
      join chapters c on c.id = r.chapter_id
      join stories s on s.id = c.story_id
      where c.audio_path is null
      group by c.id"

NEW="$(q "$BASE having max(r.updated_at) >= utc_timestamp() - interval $HOURS hour
          order by count(*) desc, max(r.updated_at) desc")"
OLD="$(q "select count(*) from ($BASE having max(r.updated_at) < utc_timestamp() - interval $HOURS hour) t")"

echo "Giờ server (UTC): $(date -u '+%F %T') · cửa sổ: ${HOURS} giờ · bỏ qua (cũ hơn): ${OLD} chương"

if [ -z "$NEW" ]; then
  echo "KHÔNG CÓ yêu cầu mới."
  exit 0
fi

made=0
while IFS=$'\t' read -r sid num cid st people clicks last title err; do
  line="truyện ${sid} chương ${num} · ${people} người/${clicks} lượt · bấm lúc ${last} UTC · ${title}"
  case "$st" in
    queued|processing) echo "ĐANG CHẠY ($st): $line" ;;
    failed)            echo "LỖI LẦN TRƯỚC (không tự thử lại): $line · lỗi: $err" ;;
    *)
      if [ "$made" -ge "$MAX" ]; then
        echo "ĐỂ LẦN SAU (đã đủ ${MAX} chương lượt này): $line"
      elif [ "$DRY" = 1 ]; then
        echo "SẼ TẠO: $line"
      else
        sudo -u www-data HOME=/tmp php artisan chapters:audio --story="$sid" --chapter="$num" --queue >/dev/null
        echo "ĐÃ XẾP HÀNG: $line"
      fi
      made=$((made + 1))
      ;;
  esac
done <<< "$NEW"
REMOTE
