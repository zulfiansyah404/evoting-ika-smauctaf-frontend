'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { apiFetch, fmtDate, electionStatus, STATUS_LABEL, getSession, clearToken } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ArrowRight, Menu, Timer, X } from 'lucide-react'
import Countdown from '@/components/Countdown'

const statusStyle: Record<string, string> = {
  active: 'bg-emerald-100 text-emerald-900 border-emerald-200',
  upcoming: 'bg-amber-100 text-amber-900 border-amber-200',
  ended: 'bg-rose-100 text-rose-900 border-rose-200',
  complete: 'bg-blue-100 text-blue-900 border-blue-200',
  inactive: 'bg-slate-100 text-slate-700 border-slate-200',
  unknown: 'bg-slate-100 text-slate-700 border-slate-200',
}

export default function LandingPage() {
  const [elections, setElections] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [session, setSession] = useState<any>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    setSession(getSession())
    ;(async () => {
      try {
        const el = await apiFetch('/elections', { auth: false }).catch(() => ({ data: [] }))
        const elList = Array.isArray(el?.data) ? el.data : []
        setElections(elList)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const logout = () => {
    clearToken()
    setSession(null)
  }

  const activeElection = elections.find((e) => electionStatus(e) === 'active') || elections[0]
  const activeStatus = activeElection ? electionStatus(activeElection) : null

  const authHref = session ? (session.role === 'admin' ? '/admin' : '/vote') : '/login'

  return (
    <div className="min-h-dvh bg-background text-foreground">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 bg-navy text-white">
        <div className="container flex h-16 items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img src="/logo.png" alt="CT ARSA Foundation & IKA" className="h-9 md:h-10 w-auto object-contain" />
          </Link>
          <nav className="hidden md:flex items-center gap-8 text-sm text-white/85">
            <a href="#kandidat" className="hover:text-gold transition-colors">Kandidat</a>
            <a href="#tentang" className="hover:text-gold transition-colors">Mekanisme</a>
          </nav>
          <div className="hidden md:flex items-center gap-3">
            {session ? (
              <>
                <Link href={authHref}>
                  <Button className="bg-gold hover:bg-gold-dark text-navy font-medium">Dashboard</Button>
                </Link>
                <Button variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10" onClick={logout}>
                  Keluar
                </Button>
              </>
            ) : (
              <Link href="/login">
                <Button className="bg-gold hover:bg-gold-dark text-navy font-medium">Masuk untuk Memilih</Button>
              </Link>
            )}
          </div>
          <button
            type="button"
            aria-label={menuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={menuOpen}
            className="md:hidden text-white p-1.5 rounded-md hover:bg-white/10 transition-colors"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
        {menuOpen && (
          <div className="md:hidden bg-navy-dark px-6 py-4 space-y-3 text-white/90">
            <a href="#kandidat" className="block py-1" onClick={() => setMenuOpen(false)}>Kandidat</a>
            <a href="#tentang" className="block py-1" onClick={() => setMenuOpen(false)}>Mekanisme</a>
            <Link href={authHref} className="block pt-2" onClick={() => setMenuOpen(false)}>
              <Button className="w-full bg-gold hover:bg-gold-dark text-navy font-medium">
                {session ? 'Dashboard' : 'Masuk untuk Memilih'}
              </Button>
            </Link>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="bg-navy text-white">
        <div className="container py-16 md:py-24 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl leading-[1.06] mb-6">
              Pemilihan Ketua IKA SMAU CT ARSA
            </h1>
            <p className="text-base sm:text-lg text-white/80 mb-8 max-w-xl leading-relaxed">
              Portal pemungutan suara resmi Ikatan Alumni SMA Unggulan CT ARSA Foundation. Setiap alumni terverifikasi memiliki satu hak suara rahasia dengan kode bukti pencatatan.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link href={authHref}>
                <Button size="lg" className="bg-gold hover:bg-gold-dark text-navy font-semibold h-12 px-7">
                  {session ? 'Buka Bilik Suara' : 'Masuk untuk Memilih'} <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <a href="#kandidat">
                <Button size="lg" variant="ghost" className="h-12 px-6 text-white hover:bg-white/10 hover:text-white">
                  Lihat Kandidat
                </Button>
              </a>
            </div>
          </div>

          {/* LIVE STATUS PANEL */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl bg-navy-light p-6 sm:p-8 text-white">
              {loading ? (
                <div className="space-y-4">
                  <Skeleton className="h-5 w-32 bg-white/10" />
                  <Skeleton className="h-8 w-3/4 bg-white/10" />
                  <Skeleton className="h-16 w-full bg-white/10" />
                </div>
              ) : activeElection ? (
                <div className="space-y-5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-gold font-medium">Status Pemilihan</span>
                    {activeStatus && (
                      <Badge variant="outline" className={statusStyle[activeStatus]}>
                        {STATUS_LABEL[activeStatus]}
                      </Badge>
                    )}
                  </div>
                  <div>
                    <h2 className="font-serif text-2xl leading-snug mb-2">{activeElection.name}</h2>
                    <p className="text-sm text-white/75 line-clamp-2">
                      {activeElection.question || activeElection.description || 'Pemungutan suara resmi Ikatan Alumni SMAU CT ARSA.'}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-4 text-sm pt-2">
                    <div>
                      <div className="text-white/60 text-xs mb-1">Mulai</div>
                      <div className="font-medium">{fmtDate(activeElection.start_time)}</div>
                    </div>
                    <div>
                      <div className="text-white/60 text-xs mb-1">Selesai</div>
                      <div className="font-medium">{fmtDate(activeElection.end_time)}</div>
                    </div>
                  </div>
                  {(activeStatus === 'active' || activeStatus === 'upcoming') && (
                    <div className="rounded-xl bg-navy p-4 flex items-center justify-between gap-3">
                      <span className="text-sm text-white/75 flex items-center gap-2">
                        <Timer className="h-4 w-4 text-gold shrink-0" />
                        {activeStatus === 'active' ? 'Berakhir dalam' : 'Dibuka dalam'}
                      </span>
                      <Countdown
                        target={activeStatus === 'active' ? activeElection.end_time : activeElection.start_time}
                        className="font-semibold text-gold tabular-nums"
                        endedText="Segera"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3 py-4">
                  <div className="text-sm text-gold font-medium">Status Pemilihan</div>
                  <h2 className="font-serif text-2xl">Belum Ada Agenda Aktif</h2>
                  <p className="text-sm text-white/75">
                    Panitia belum mempublikasikan jadwal pemilihan. Informasi akan tampil otomatis di panel ini saat pemilihan dibuka.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* KANDIDAT KETUA IKA SMAUCTAF */}
      <section id="kandidat" className="bg-secondary py-20">
        <div className="container">
          <div className="mb-12 text-center max-w-2xl mx-auto">
            <h2 className="font-serif text-3xl md:text-4xl text-navy mb-3">
              Kandidat Ketua IKA SMAUCTAF
            </h2>
            <p className="text-muted-foreground text-base">
              Kenali calon Ketua Ikatan Alumni SMA Unggulan CT ARSA Foundation periode mendatang.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {[
              {
                number: 1,
                name: 'Didi Ilham',
                batch: 'Angkatan 3',
                image: '/calon-1-didi-ilham.png',
              },
              {
                number: 2,
                name: 'Rizky Hermawan',
                batch: 'Angkatan 1',
                image: '/calon-2-rizky-hermawan.png',
              },
            ].map((calon) => (
              <article
                key={calon.number}
                className="rounded-2xl bg-card border border-border/60 overflow-hidden flex flex-col items-center text-center shadow-sm"
              >
                <div className="w-full pt-8 px-6 bg-gradient-to-b from-navy/5 to-transparent flex items-end justify-center h-80 sm:h-96 overflow-hidden">
                  <img
                    src={calon.image}
                    alt={`Calon No. ${calon.number} ${calon.name}`}
                    className="h-full w-auto object-contain object-bottom"
                  />
                </div>
                <div className="w-full p-6 sm:p-7 border-t border-border/50 space-y-2">
                  <div className="inline-block rounded-full bg-navy text-gold text-xs font-semibold px-3 py-1">
                    Calon No. {calon.number}
                  </div>
                  <h3 className="font-serif text-2xl text-navy font-bold">
                    {calon.name}
                  </h3>
                  <p className="text-sm text-muted-foreground font-medium">
                    {calon.batch}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link href={authHref}>
              <Button size="lg" className="bg-navy hover:bg-navy-light text-white h-12 px-8">
                Pilih di Bilik Suara <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* MEKANISME — 3-Column Typographic Flow */}
      <section id="tentang" className="container py-20">
        <div className="mb-12 max-w-2xl">
          <h2 className="font-serif text-3xl md:text-4xl text-navy mb-3">
            Alur Pemungutan Suara
          </h2>
          <p className="text-muted-foreground text-base">
            Tiga langkah singkat untuk memastikan suara Anda tercatat sah tanpa mengorbankan kerahasiaan pilihan.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              step: '1',
              title: 'Masuk dengan Akun Terdaftar',
              desc: 'Gunakan email atau nomor ponsel yang telah diverifikasi panitia IKA SMAU CT ARSA untuk mengakses bilik suara.',
            },
            {
              step: '2',
              title: 'Tentukan Pilihan Anda',
              desc: 'Tinjau profil kandidat atau opsi keputusan pada sesi aktif, lalu kirimkan suara secara rahasia. Sistem mencegah suara ganda.',
            },
            {
              step: '3',
              title: 'Simpan Bukti Suara (Receipt)',
              desc: 'Setelah suara masuk, Anda menerima kode bukti unik sebagai tanda partisipasi tercatat dalam rekapitulasi resmi.',
            },
          ].map((item) => (
            <div key={item.step} className="rounded-xl bg-secondary p-6 sm:p-8 space-y-3">
              <div className="font-serif text-4xl text-gold-dark">{item.step}</div>
              <h3 className="font-serif text-xl text-navy">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-navy text-white">
        <div className="container py-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="font-serif text-3xl md:text-4xl mb-3">Gunakan Hak Suara Anda</h2>
            <p className="text-white/80">
              Partisipasi setiap angkatan menentukan arah kepengurusan Ikatan Alumni SMAU CT ARSA Foundation.
            </p>
          </div>
          <Link href={authHref}>
            <Button size="lg" className="bg-gold hover:bg-gold-dark text-navy font-semibold h-12 px-8 shrink-0">
              {session ? 'Buka Bilik Suara' : 'Masuk Sekarang'} <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </section>

      <footer className="bg-navy-dark text-white/75">
        <div className="container py-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
          <div className="flex items-center gap-3">
            <img src="/logo.png" alt="CT ARSA Foundation & IKA" className="h-7 w-auto object-contain brightness-95" />
            <span>E-Voting Pemilihan Ketua Ikatan Alumni</span>
          </div>
          <div>&copy; {new Date().getFullYear()} Ikatan Alumni SMAU CT ARSA. Seluruh hak cipta dilindungi.</div>
        </div>
      </footer>
    </div>
  )
}
