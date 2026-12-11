#!/usr/bin/env python3
"""
Download real street photos from Mapillary (CC BY-SA 4.0) for the photo mode.
Run on the VPS (no extra packages needed, Python 3.8+):

    python3 fetch_mapillary.py --token 'MLY|xxxx' --out /srv/geotrainer --per-country 30

Creates  <out>/photos/<CC>/<id>.jpg  and  <out>/photos.json
Running again adds photos and keeps the existing ones.
Get a free token: https://www.mapillary.com/dashboard/developers  (create app -> "Client Token").
"""
import argparse, json, os, random, sys, time, urllib.error, urllib.parse, urllib.request

API = 'https://graph.mapillary.com/images'

# Points inside towns/cities (lat, lon). Several per country for variety (city + smaller towns).
POINTS = {
    'JP': [(35.6895, 139.6917), (34.6937, 135.5023), (43.0621, 141.3544), (33.5904, 130.4017), (36.5613, 136.6562), (34.3853, 132.4553), (38.2682, 140.8694), (35.1815, 136.9066)],
    'BR': [(-23.5505, -46.6333), (-22.9068, -43.1729), (-19.9167, -43.9345), (-30.0346, -51.2177), (-3.7319, -38.5267), (-25.4284, -49.2733), (-12.9714, -38.5014), (-15.7939, -47.8828)],
    'RU': [(55.7558, 37.6173), (59.9343, 30.3351), (56.8389, 60.6057), (55.0084, 82.9357), (55.7963, 49.1088), (54.7388, 55.9721), (47.2357, 39.7015), (53.1959, 50.1002)],
    'US': [(40.7128, -74.0060), (34.0522, -118.2437), (41.8781, -87.6298), (29.7604, -95.3698), (39.7392, -104.9903), (47.6062, -122.3321), (33.7490, -84.3880), (44.9778, -93.2650)],
    'AU': [(-33.8688, 151.2093), (-37.8136, 144.9631), (-27.4698, 153.0251), (-31.9505, 115.8605), (-34.9285, 138.6007), (-35.2809, 149.1300), (-19.2590, 146.8169), (-23.6980, 133.8807)],
    'ZA': [(-26.2041, 28.0473), (-33.9249, 18.4241), (-29.8587, 31.0218), (-25.7479, 28.2293), (-33.9608, 25.6022), (-29.1183, 26.2140), (-23.9045, 29.4689)],
    'IN': [(28.6139, 77.2090), (19.0760, 72.8777), (12.9716, 77.5946), (13.0827, 80.2707), (22.5726, 88.3639), (17.3850, 78.4867), (26.9124, 75.7873), (18.5204, 73.8567)],
    'TH': [(13.7563, 100.5018), (18.7883, 98.9853), (7.8804, 98.3923), (14.9799, 102.0978), (16.4419, 102.8360), (12.9236, 100.8825), (7.0084, 100.4747)],
    'FR': [(48.8566, 2.3522), (45.7640, 4.8357), (43.2965, 5.3698), (43.6047, 1.4442), (47.2184, -1.5536), (48.5734, 7.7521), (44.8378, -0.5792), (50.6292, 3.0573)],
    'DE': [(52.5200, 13.4050), (48.1351, 11.5820), (50.9375, 6.9603), (53.5511, 9.9937), (50.1109, 8.6821), (51.0504, 13.7373), (48.7758, 9.1829), (51.3397, 12.3731)],
    'ES': [(40.4168, -3.7038), (41.3874, 2.1686), (37.3891, -5.9845), (39.4699, -0.3763), (43.2630, -2.9350), (41.6488, -0.8891), (36.7213, -4.4214), (42.8782, -8.5448)],
    'IT': [(41.9028, 12.4964), (45.4642, 9.1900), (40.8518, 14.2681), (45.0703, 7.6869), (44.4949, 11.3426), (43.7696, 11.2558), (38.1157, 13.3615), (45.4408, 12.3155)],
    'GB': [(51.5074, -0.1278), (53.4808, -2.2426), (52.4862, -1.8904), (55.9533, -3.1883), (53.8008, -1.5491), (51.4545, -2.5879), (54.9783, -1.6178), (51.4816, -3.1791)],
    'NL': [(52.3676, 4.9041), (51.9244, 4.4777), (52.0907, 5.1214), (51.4416, 5.4697), (53.2194, 6.5665), (52.0705, 4.3007), (51.8126, 5.8372)],
    'PT': [(38.7223, -9.1393), (41.1579, -8.6291), (40.2033, -8.4103), (37.0194, -7.9304), (41.5454, -8.4265), (38.5244, -8.8882), (39.7436, -8.8071)],
    'SE': [(59.3293, 18.0686), (57.7089, 11.9746), (55.6050, 13.0038), (59.8586, 17.6389), (58.4108, 15.6214), (63.8258, 20.2630), (56.8777, 14.8091)],
    'PL': [(52.2297, 21.0122), (50.0647, 19.9450), (51.7592, 19.4560), (51.1079, 17.0385), (52.4064, 16.9252), (54.3520, 18.6466), (50.2649, 19.0238), (51.2465, 22.5684)],
    'CZ': [(50.0755, 14.4378), (49.1951, 16.6068), (49.8209, 18.2625), (49.7384, 13.3736), (50.7663, 15.0543), (49.5938, 17.2509), (48.9745, 14.4743)],
    'UA': [(50.4501, 30.5234), (49.8397, 24.0297), (46.4825, 30.7233), (48.4647, 35.0462), (49.9935, 36.2304), (49.5535, 25.5948), (48.9226, 24.7111), (49.2331, 28.4682)],
    'RO': [(44.4268, 26.1025), (46.7712, 23.6236), (45.7489, 21.2087), (47.1585, 27.6014), (45.6427, 25.5887), (44.1598, 28.6348), (44.3302, 23.7949)],
    'HU': [(47.4979, 19.0402), (47.5316, 21.6273), (46.2530, 20.1414), (48.1035, 20.7784), (46.0727, 18.2323), (47.6875, 17.6504), (47.1860, 18.4221)],
    'BG': [(42.6977, 23.3219), (42.1354, 24.7453), (43.2141, 27.9147), (42.5048, 27.4626), (43.8564, 25.9708), (42.4258, 25.6345)],
    'RS': [(44.7866, 20.4489), (45.2671, 19.8335), (43.3209, 21.8958), (44.0128, 20.9114), (46.1003, 19.6658), (43.8914, 20.3497)],
    'LT': [(54.6872, 25.2797), (54.8985, 23.9036), (55.7033, 21.1443), (55.9349, 23.3137), (55.7348, 24.3575), (54.3973, 24.0522)],
    'MX': [(19.4326, -99.1332), (20.6597, -103.3496), (25.6866, -100.3161), (19.0414, -98.2063), (21.1619, -86.8515), (20.9674, -89.5926), (32.5149, -117.0382), (16.7569, -93.1292)],
    'AR': [(-34.6037, -58.3816), (-31.4201, -64.1888), (-32.9442, -60.6505), (-32.8895, -68.8458), (-24.7821, -65.4232), (-38.0055, -57.5426), (-26.8083, -65.2176)],
    'CL': [(-33.4489, -70.6693), (-33.0472, -71.6127), (-36.8201, -73.0444), (-38.7359, -72.5904), (-23.6509, -70.3975), (-29.9027, -71.2519), (-41.4689, -72.9411)],
    'CO': [(4.7110, -74.0721), (6.2442, -75.5812), (3.4516, -76.5320), (10.9685, -74.7813), (10.3910, -75.4794), (7.1193, -73.1227), (4.8133, -75.6961)],
    'PE': [(-12.0464, -77.0428), (-16.4090, -71.5375), (-13.5320, -71.9675), (-8.1116, -79.0288), (-6.7714, -79.8409), (-12.0651, -75.2049)],
    'EC': [(-0.1807, -78.4678), (-2.1710, -79.9224), (-2.9001, -79.0059), (-1.2491, -78.6168), (-0.9677, -80.7089), (-3.9931, -79.2042)],
    'UY': [(-34.9011, -56.1645), (-34.9667, -54.9500), (-31.3833, -57.9667), (-32.3214, -58.0756), (-34.4626, -57.8400), (-30.9053, -55.5508)],
    'KR': [(37.5665, 126.9780), (35.1796, 129.0756), (35.8714, 128.6014), (37.4563, 126.7052), (35.1595, 126.8526), (36.3504, 127.3845), (33.4996, 126.5312)],
    'TW': [(25.0330, 121.5654), (22.6273, 120.3014), (24.1477, 120.6736), (22.9997, 120.2270), (24.8138, 120.9675), (23.9910, 121.6111)],
    'ID': [(-6.2088, 106.8456), (-7.2575, 112.7521), (-6.9175, 107.6191), (3.5952, 98.6722), (-7.7956, 110.3695), (-8.6500, 115.2167), (-5.1477, 119.4327)],
    'MY': [(3.1390, 101.6869), (5.4141, 100.3288), (1.4927, 103.7414), (4.5975, 101.0901), (2.1896, 102.2501), (5.9804, 116.0735), (1.5533, 110.3592)],
    'PH': [(14.5995, 120.9842), (10.3157, 123.8854), (7.1907, 125.4553), (16.4023, 120.5960), (10.7202, 122.5621), (8.4542, 124.6319)],
    'KE': [(-1.2921, 36.8219), (-4.0435, 39.6682), (-0.0917, 34.7680), (-0.3031, 36.0800), (0.5143, 35.2698), (-0.4167, 36.9500)],
    'TR': [(41.0082, 28.9784), (39.9334, 32.8597), (38.4237, 27.1428), (36.8969, 30.7133), (40.1885, 29.0610), (37.0000, 35.3213), (41.0027, 39.7168), (37.8746, 32.4932)],
}


def api_get(params, token, retries=3):
    q = dict(params, access_token=token)
    url = API + '?' + urllib.parse.urlencode(q)
    for attempt in range(retries):
        try:
            with urllib.request.urlopen(url, timeout=30) as r:
                return json.loads(r.read().decode('utf-8'))
        except urllib.error.HTTPError as e:
            body = e.read().decode('utf-8', 'ignore')[:200]
            if e.code in (401, 403):
                sys.exit(f'Mapillary rejected the token ({e.code}): {body}')
            print(f'  HTTP {e.code}: {body}', file=sys.stderr)
        except Exception as e:  # network hiccup
            print(f'  error: {e}', file=sys.stderr)
        time.sleep(2 * (attempt + 1))
    return {'data': []}


def download(url, path):
    tmp = path + '.part'
    try:
        with urllib.request.urlopen(url, timeout=60) as r, open(tmp, 'wb') as f:
            f.write(r.read())
        if os.path.getsize(tmp) < 15000:  # tiny = broken/blank
            os.remove(tmp)
            return False
        os.replace(tmp, path)
        return True
    except Exception as e:
        print(f'  download failed: {e}', file=sys.stderr)
        if os.path.exists(tmp):
            os.remove(tmp)
        return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--token', required=True, help="Mapillary client token, e.g. 'MLY|123|abc'")
    ap.add_argument('--out', required=True, help='Web root of the app, e.g. /srv/geotrainer')
    ap.add_argument('--per-country', type=int, default=30)
    ap.add_argument('--countries', default='', help='Comma list, e.g. JP,BR (default: all)')
    ap.add_argument('--min-year', type=int, default=2016)
    args = ap.parse_args()

    db_path = os.path.join(args.out, 'photos.json')
    db = {'countries': {}}
    if os.path.exists(db_path):
        with open(db_path, encoding='utf-8') as f:
            db = json.load(f)
        db.setdefault('countries', {})

    min_ms = int(time.mktime((args.min_year, 1, 1, 0, 0, 0, 0, 0, 0)) * 1000)
    wanted = [c.strip().upper() for c in args.countries.split(',') if c.strip()] or list(POINTS)

    for cc in wanted:
        pts = POINTS.get(cc)
        if not pts:
            print(f'{cc}: no points defined, skipping')
            continue
        have = db['countries'].get(cc, [])
        have_ids = {p['id'] for p in have}
        need = args.per_country - len(have)
        print(f'{cc}: have {len(have)}, need {max(need, 0)}')
        if need <= 0:
            continue
        os.makedirs(os.path.join(args.out, 'photos', cc), exist_ok=True)
        per_point = max(2, -(-need // len(pts)) + 1)
        tries = 0
        while need > 0 and tries < len(pts) * 3:
            lat, lon = pts[tries % len(pts)]
            tries += 1
            # jitter: city centre first, then suburbs further out
            j = 0.0 if tries <= len(pts) else random.uniform(0.02, 0.08)
            lat += random.uniform(-j, j)
            lon += random.uniform(-j, j)
            d = 0.01
            res = api_get({
                'fields': 'id,thumb_1024_url,is_pano,creator,captured_at,sequence',
                'bbox': f'{lon - d:.5f},{lat - d:.5f},{lon + d:.5f},{lat + d:.5f}',
                'limit': 200,
            }, args.token)
            cands = [x for x in res.get('data', [])
                     if not x.get('is_pano') and x.get('thumb_1024_url')
                     and (x.get('captured_at') or 0) >= min_ms and x['id'] not in have_ids]
            random.shuffle(cands)
            seqs, got = set(), 0
            for x in cands:
                if got >= per_point or need <= 0:
                    break
                seq = x.get('sequence') or x['id']
                if seq in seqs:
                    continue  # one photo per drive sequence = more variety
                rel = f'photos/{cc}/{x["id"]}.jpg'
                if download(x['thumb_1024_url'], os.path.join(args.out, rel)):
                    seqs.add(seq)
                    have_ids.add(x['id'])
                    user = (x.get('creator') or {}).get('username') or 'mapillary'
                    have.append({'f': rel, 'id': x['id'], 'u': user})
                    got += 1
                    need -= 1
                time.sleep(0.15)
            print(f'  point {tries}: +{got} (total {len(have)})')
            time.sleep(0.3)
        db['countries'][cc] = have
        with open(db_path + '.tmp', 'w', encoding='utf-8') as f:
            json.dump(db, f, ensure_ascii=False)
        os.replace(db_path + '.tmp', db_path)

    total = sum(len(v) for v in db['countries'].values())
    print(f'Done. {total} photos in {db_path}')


if __name__ == '__main__':
    main()
