# Global Leasing vebsaytı — Vercel + Upstash Redis

Saytın özü `index.html` faylıdır. Redaktə rejimində edilən dəyişikliklər (mətnlər, şəkillər, ölçülər, bölmələrin sırası) **Upstash Redis** bazasında saxlanılır. Ona görə bir nəfər dəyişib «Yadda saxla» basanda, saytı açan hər kəs yeni versiyanı görür.

## Qovluğun quruluşu

```
index.html     sayt (bütün dizayn, şəkillər və redaktor içindədir)
api/data.js    saytın vəziyyətini və yüklənən şəkilləri Redis-də saxlayır (GET / POST /api/data)
package.json   @upstash/redis paketi
README.md      bu təlimat
```

## Vercel-ə yükləmək (bir dəfəlik)

1. **Layihəni yükləyin.** Qovluğu GitHub-a yükləyib Vercel-də **Add New → Project** ilə seçin. Və ya kompüterdə qovluğun içində `npx vercel` əmrini işlədin.
2. **Framework Preset** olaraq **Other** seçin. Build Command və Output Directory boş qalsın.
3. **Redis-i qoşun.** Vercel-də layihəni açın → **Storage** → **Create Database** → **Upstash** → **Redis** → yaradın və bu layihəyə qoşun (**Connect Project**). Lazım olan açarlar (`UPSTASH_REDIS_REST_URL` / `KV_REST_API_URL` və tokeni) avtomatik əlavə olunur.
4. **Redeploy edin** ki, Redis açarları işə düşsün (**Deployments → … → Redeploy**).

## Saytı necə redaktə etmək olar

1. Saytı açın və sol aşağıdakı **«Saytı redaktə et»** düyməsini basın. Parol soruşulur: **abc111**. Parol həmin brauzer pəncərəsi bağlanana qədər yadda qalır.
2. Mətnə klikləyib yazın, şəkilə klikləyib **«Şəkli dəyiş»** seçin, blokların ölçüsünü və yerini dəyişin.
3. Əlavə etmək və silmək:
   - **Mətn:** mətnə klikləyin → **«+ Mətn əlavə et»** onun altına yeni paraqraf əlavə edir, **«Sil»** mətni silir.
   - **Siyahılar** (üstünlüklər, tərəfdaş loqoları, suallar, hesabatlar, filiallar): siyahının altındakı göy **«+ … əlavə et»** düyməsi və ya elementə klikləyib **«+ Yeni element»** yeni element yaradır. **«Sil»** elementi silir.
   - **Məhsullar:** Məhsullar səhifəsində aşağıdakı **«+ Yeni məhsul əlavə et»** düyməsi. Məhsula klikləyəndə **«Kateqoriya ↻»** və **«Məhsulu sil»** düymələri çıxır.
   - Redaktə rejimində silinmiş elementlər solğun qırmızı çərçivə ilə görünür. Onu seçib **«Bərpa et»** basmaq olar. Ziyarətçilər silinmiş elementləri görmür.
4. Yuxarıdakı yaşıl **«Yadda saxla»** düyməsini basın.
5. Saxlanandan sonra saytı açan hər kəs dəyişiklikləri görür.

Qeydlər:

- Redaktə parolu **abc111**-dir. Parolu dəyişmək üçün Vercel-də **Settings → Environment Variables** bölməsində `EDIT_PASSWORD` adlı dəyişən yaradıb yeni parolu yazın və **Redeploy** edin. Parol serverdə yoxlanılır, parolsuz heç kim dəyişiklik saxlaya bilməz.
- Saxlanmamış dəyişikliklər yalnız sizin brauzerinizdə qalır, başqaları görmür.
- İki nəfər eyni vaxtda redaktə edib saxlasa, ikinci şəxsə «Başqa birisi daha yeni versiya saxlayıb» xəbərdarlığı çıxır və köhnə versiya yenisinin üstünə yazılmır. Səhifəni yeniləyib dəyişikliyi təkrar etmək lazımdır.
- Yüklənən şəkillər brauzerdə avtomatik kiçildilir (ən çox 1600 piksel), sonra ayrıca Redis-də saxlanılır.
- «Daha çox → Bütün dəyişiklikləri sıfırla» saytı ilkin vəziyyətinə qaytarır. «Yadda saxla» basılanda bu, hamı üçün tətbiq olunur.

## Kompüterdə yoxlamaq (istəyə görə)

```
npm install
npx vercel link
npx vercel env pull .env.local
npx vercel dev
```

Sonra `http://localhost:3000` ünvanını açın.
