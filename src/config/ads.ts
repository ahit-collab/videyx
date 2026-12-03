/**
 * ============================================================
 * PUSAT KONFIGURASI IKLAN & MONETISASI (X-VIDEY)
 * ============================================================
 * Panduan Cepat:
 * 1. Untuk mengubah/menambah Smartlink secara permanen, tempel URL Smartlink
 *    (1 baris = 1 link) pada kolom `smartlink` di bawah.
 *    Jika diisi lebih dari 1 link, sistem otomatis merotasi secara acak tanpa
 *    mengulang link yang sama berturut-turut.
 * 2. Untuk iklan lainnya (nativeBanner, popunder, socialBar), biarkan kosong ("")
 *    jika belum digunakan.
 */

export interface AdConfig {
  /**
   * IKLAN UTAMA: Smartlink (mendukung 1 atau banyak URL — pisahkan per baris)
   */
  smartlink: string;

  /**
   * OPSIONAL: Native Banner (biarkan kosong "" jika belum dipakai)
   */
  nativeBanner: string;

  /**
   * OPSIONAL: Popunder (biarkan kosong "" jika belum dipakai)
   */
  popunder: string;

  /**
   * OPSIONAL: Social Bar (biarkan kosong "" jika belum dipakai)
   */
  socialBar: string;
}

export const DEFAULT_AD_CONFIG: AdConfig = {
  // Daftar Smartlink (otomatis tampil berbeda-beda setiap klik):
  smartlink: `https://apiguinee.org/4/9fc7ff10c56484551924fe3a90bf5062
https://asiafilm.org/4/ae573269ab1fd70edf17bd4d85ddf60d
https://asiafilm.org/4/caadaf2970c471fad7741b13d59fd6c2
https://auctionr.org/4/1fdbb3ce884874941c26873304d25630
https://auctionr.org/4/b8dae9779704584e387acba481a039cb
https://auctionr.org/4/a688f65f829d148789686be1c16b1f1b
https://auctionr.org/4/e7c2806f2ad162669263f6ce2fc74e6d
https://auctionr.org/4/80c32bd57fb74b27e36e7d8e2a9f6f7c
https://asiafilm.org/4/2575e590ff931bd13a0c050304a1d1d5
https://asiafilm.org/4/74cb65e0031f6e336d709e3aece286e7
https://asiafilm.org/4/bd0a07546f08f5eadafcc09ff704fae3`,

  // Biarkan kosong ("") selama belum digunakan:
  nativeBanner: ``,
  popunder: ``,
  socialBar: ``,
};
