# CHUYỂN ẢNH Supabase Storage -> kho R2 (anh.vivatrip.vn): nén WebP ≤1280px + ảnh nhỏ "_t" ≤480px, đổi link trong DB.
# Chạy:  python3 -I scripts/r2-migrate.py <thư mục tạm> collect|upload|verify|apply
#   collect: lấy danh sách link ảnh Supabase đang được dùng (products, product_images, cruise_images, tours.images) -> r2urls.txt
#   upload : tải ảnh gốc, nén, PUT lên R2 -> r2map.json (cũ -> mới). Chạy lại được, bỏ qua ảnh đã xong.
#   verify : kiểm tra mọi link mới mở được (HTTP 200) — gửi kèm User-Agent trình duyệt vì Cloudflare chặn UA mặc định của Python
#   apply  : đổi link trong DB (1 transaction)
# Cần biến môi trường: R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, SUPABASE_ACCESS_TOKEN, SUPABASE_PROJECT_REF.
# Mạng cần mở: <R2_ACCOUNT_ID>.r2.cloudflarestorage.com, anh.vivatrip.vn, api.supabase.com, <ref>.supabase.co.
# KHÔNG xoá ảnh Supabase — xoá là bước riêng, làm sau khi đã kiểm tra web hiển thị đúng.
import sys, os, io, json, hmac, hashlib, datetime, urllib.request, urllib.parse, concurrent.futures as cf, re
from PIL import Image, ImageOps
S, mode = sys.argv[1], sys.argv[2]
ACC = os.environ.get('R2_ACCOUNT_ID', 'ac05e3f80d65f0c7f99d79a0a4e2c9e4'); BUCKET = os.environ.get('R2_BUCKET', 'vivatrip-anh')
PUB = 'https://anh.vivatrip.vn'
MAP = os.path.join(S, 'r2map.json'); m = json.load(open(MAP)) if os.path.exists(MAP) else {}
URLS = os.path.join(S, 'r2urls.txt')
urls = [l.strip() for l in open(URLS) if l.strip()] if os.path.exists(URLS) else []

def sql(query):
    req = urllib.request.Request(f"https://api.supabase.com/v1/projects/{os.environ['SUPABASE_PROJECT_REF']}/database/query",
        data=json.dumps({'query': query}).encode(), method='POST',
        headers={'Authorization': 'Bearer ' + os.environ['SUPABASE_ACCESS_TOKEN'], 'Content-Type': 'application/json'})
    return json.loads(urllib.request.urlopen(req, timeout=300).read())

def put(key, data, ctype):
    ak, sk = os.environ['R2_ACCESS_KEY_ID'], os.environ['R2_SECRET_ACCESS_KEY']
    host = f'{ACC}.r2.cloudflarestorage.com'; now = datetime.datetime.utcnow()
    amz = now.strftime('%Y%m%dT%H%M%SZ'); date = amz[:8]; scope = f'{date}/auto/s3/aws4_request'
    path = '/' + BUCKET + '/' + '/'.join(urllib.parse.quote(p, safe='') for p in key.split('/'))
    ph = hashlib.sha256(data).hexdigest()
    hdr = {'host': host, 'x-amz-content-sha256': ph, 'x-amz-date': amz, 'content-type': ctype, 'cache-control': 'public, max-age=31536000, immutable'}
    sh = ';'.join(sorted(hdr)); canon = '\n'.join(['PUT', path, '', ''.join(f'{k}:{hdr[k]}\n' for k in sorted(hdr)), sh, ph])
    sts = '\n'.join(['AWS4-HMAC-SHA256', amz, scope, hashlib.sha256(canon.encode()).hexdigest()])
    k = ('AWS4' + sk).encode()
    for x in (date, 'auto', 's3', 'aws4_request'): k = hmac.new(k, x.encode(), hashlib.sha256).digest()
    sig = hmac.new(k, sts.encode(), hashlib.sha256).hexdigest()
    h = {kk: v for kk, v in hdr.items() if kk != 'host'}; h['Authorization'] = f'AWS4-HMAC-SHA256 Credential={ak}/{scope}, SignedHeaders={sh}, Signature={sig}'
    for a in range(4):
        try: urllib.request.urlopen(urllib.request.Request(f'https://{host}{path}', data=data, method='PUT', headers=h), timeout=90).read(); return
        except Exception:
            if a == 3: raise

def enc(im, mx, q):
    im = im.copy(); im.thumbnail((mx, mx), Image.LANCZOS); b = io.BytesIO(); im.save(b, 'WEBP', quality=q, method=5); return b.getvalue()

def one(u):
    if u in m: return 0
    raw = urllib.request.urlopen(u, timeout=90).read()
    rel = urllib.parse.unquote(u.split('/storage/v1/object/public/', 1)[1])            # product-images/abc/1-x.jpg
    base = 'sb/' + re.sub(r'[^A-Za-z0-9/_.-]+', '-', rel.rsplit('.', 1)[0])[:180]
    im = ImageOps.exif_transpose(Image.open(io.BytesIO(raw))).convert('RGB')
    big, small = enc(im, 1280, 80), enc(im, 480, 72)
    put(base + '.webp', big, 'image/webp'); put(base + '_t.webp', small, 'image/webp')
    m[u] = f'{PUB}/{base}.webp'
    return len(raw) - len(big)

if mode == 'collect':
    rows = sql("""select distinct u from (select thumbnail_url u from public.products union select image_url from public.product_images
      union select url from public.cruise_images union select unnest(images) from public.tours) x where u like '%supabase.co/storage/v1/object/public/%'""")
    open(URLS, 'w').write('\n'.join(r['u'] for r in rows)); print(len(rows), 'link ->', URLS)
elif mode == 'verify':
    bad = []
    def chk(v):
        try: return urllib.request.urlopen(urllib.request.Request(v, method='HEAD', headers={'User-Agent': 'Mozilla/5.0 (r2-verify)'}), timeout=60).status == 200
        except Exception: return False
    with cf.ThreadPoolExecutor(16) as ex:
        for (a, b), ok in zip(m.items(), ex.map(chk, m.values())):
            if not ok: bad.append(b)
    print('lỗi', len(bad), '/', len(m)); print('\n'.join(bad[:20]))
elif mode == 'upload':
    saved = 0; n = 0
    with cf.ThreadPoolExecutor(8) as ex:
        futs = {ex.submit(one, u): u for u in urls}
        for f in cf.as_completed(futs):
            try: saved += f.result() or 0
            except Exception as e: print('LỖI', futs[f][-80:], e)
            n += 1
            if n % 100 == 0: json.dump(m, open(MAP, 'w')); print(n, '/', len(urls), flush=True)
    json.dump(m, open(MAP, 'w')); print('xong', len(m), 'ảnh; bớt', saved // 1048576, 'MB')
elif mode == 'apply':
    q = lambda s: "'" + s.replace("'", "''") + "'"
    vals = ',\n'.join(f'({q(a)},{q(b)})' for a, b in m.items())
    body = f"""begin;
create temp table r2map(old text primary key, new text) on commit drop;
insert into r2map values {vals};
update public.products p set thumbnail_url = r.new from r2map r where p.thumbnail_url = r.old;
update public.product_images p set image_url = r.new from r2map r where p.image_url = r.old;
update public.cruise_images p set url = r.new from r2map r where p.url = r.old;
update public.tours t set images = (select array_agg(coalesce(r.new, u) order by i) from unnest(t.images) with ordinality x(u, i) left join r2map r on r.old = x.u)
  where exists (select 1 from unnest(t.images) u join r2map r on r.old = u);
commit;"""
    open(os.path.join(S, 'r2apply.sql'), 'w').write(body)
    print(sql(body)); print('đã đổi', len(m), 'link sang R2')
