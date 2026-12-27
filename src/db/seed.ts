import { config } from 'dotenv'
import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { materi } from './schema'

config({ path: ['.env.local', '.env'] })

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) {
  throw new Error('DATABASE_URL tidak ditemukan di .env.local atau .env')
}

const seedMateri = [
  {
    id: 'router',
    judul: 'TanStack Router',
    deskripsi:
      'File-based routing, type-safe Link, dynamic params ($id), dan URL search params.',
    ringkasan:
      'Mengatur navigasi, dynamic route ($id), dan URL search params secara 100% type-safe dari ujung ke ujung.',
    level: 'pemula',
    urutan: 1,
  },
  {
    id: 'start',
    judul: 'TanStack Start (SSR & Server Fn)',
    deskripsi:
      'Full-stack React dengan SSR, Route Loader, dan Server Functions yang aman & type-safe.',
    ringkasan:
      'Framework full-stack React di atas TanStack Router untuk mengambil data di server, mutasi database, dan SSR.',
    level: 'lanjutan',
    urutan: 2,
  },
  {
    id: 'query',
    judul: 'TanStack Query',
    deskripsi:
      'Fetch data API, caching otomatis, background refetch, dan mutation tanpa ribet useEffect.',
    ringkasan:
      'Mengelola server state: fetching, caching, loading/error state, invalidation, dan sinkronisasi data otomatis.',
    level: 'pemula',
    urutan: 3,
  },
  {
    id: 'table',
    judul: 'TanStack Table',
    deskripsi:
      'Headless table engine untuk sorting, filtering, pagination, dan grouping data kompleks.',
    ringkasan:
      'Membangun tabel fleksibel dengan kontrol penuh atas tampilan UI (Tailwind / shadcn) tanpa dibatasi styling bawaan.',
    level: 'pemula',
    urutan: 4,
  },
  {
    id: 'form',
    judul: 'TanStack Form',
    deskripsi:
      'Form state management modern yang type-safe dengan validasi field & async validation.',
    ringkasan:
      'Mengelola form kecil hingga kompleks dengan performa tinggi dan dukungan schema validator seperti Zod.',
    level: 'lanjutan',
    urutan: 5,
  },
]

async function main() {
  const pool = new Pool({ connectionString: databaseUrl })
  const db = drizzle(pool)

  console.log('🌱 Seeding tabel materi...')

  for (const item of seedMateri) {
    await db
      .insert(materi)
      .values(item)
      .onConflictDoUpdate({
        target: materi.id,
        set: {
          judul: item.judul,
          deskripsi: item.deskripsi,
          ringkasan: item.ringkasan,
          level: item.level,
          urutan: item.urutan,
        },
      })
  }

  console.log(`✅ Berhasil seed ${seedMateri.length} data materi!`)
  await pool.end()
}

main().catch((err) => {
  console.error('❌ Gagal menjalankan seed:', err)
  process.exit(1)
})
