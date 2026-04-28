import React, { useState, useEffect, useMemo } from 'react';
import { 
  Camera,
  Upload,
  User,
  Users, 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  Filter, 
  X, 
  LogOut, 
  UserCircle,
  Phone,
  Calendar,
  MapPin,
  ChevronDown,
  Info,
  Download
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Helper for tailwind classes
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Types
interface Member {
  id: number;
  nama: string;
  no_wa: string;
  rayon: string;
  ranting: string;
  tahun_disahkan: number;
  ttl: string;
  alamat: string;
  foto_url?: string;
  created_at?: string;
}

const PSHT_GOLD = "#D4AF37";

export default function App() {
  const [members, setMembers] = useState<Member[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);
  const [loading, setLoading] = useState(true);
  
  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRayon, setFilterRayon] = useState("Semua");
  const [filterRanting, setFilterRanting] = useState("Semua");
  const [filterTahun, setFilterTahun] = useState("Semua");

  // Auth Modal
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");

  const fetchMembers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filterRayon !== "Semua") params.append('rayon', filterRayon);
      if (filterRanting !== "Semua") params.append('ranting', filterRanting);
      if (filterTahun !== "Semua") params.append('tahun', filterTahun);
      
      const res = await fetch(`/api/members?${params.toString()}`);
      const data = await res.json();
      setMembers(data);
    } catch (err) {
      console.error("Failed to fetch members", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMembers();
  }, [searchTerm, filterRayon, filterRanting, filterTahun]);

  const confirmDelete = async () => {
    if (!memberToDelete) return;
    try {
      const res = await fetch(`/api/members/${memberToDelete.id}`, { method: 'DELETE' });
      const data = await res.json();
      
      if (res.ok && data.success) {
        if (editingMember?.id === memberToDelete.id) {
          setEditingMember(null);
        }
        fetchMembers();
        setMemberToDelete(null);
      } else {
        alert("Gagal menghapus: " + (data.error || "Gagal menghubungi server"));
      }
    } catch (err) {
      console.error("Delete failed", err);
      alert("Terjadi kesalahan saat menghapus data.");
    }
  };

  const exportToCSV = () => {
    if (members.length === 0) {
      alert("Tidak ada data untuk diekspor.");
      return;
    }

    // Prepare CSV data
    const headers = ["ID", "Nama", "No WA", "Rayon", "Ranting", "Tahun Disahkan", "TTL", "Alamat"];
    const csvRows = members.map(m => [
      m.id,
      `"${m.nama.replace(/"/g, '""')}"`,
      `"${(m.no_wa || "").replace(/"/g, '""')}"`,
      `"${m.rayon.replace(/"/g, '""')}"`,
      `"${m.ranting.replace(/"/g, '""')}"`,
      m.tahun_disahkan,
      `"${(m.ttl || "").replace(/"/g, '""')}"`,
      `"${(m.alamat || "").replace(/"/g, '""')}"`
    ]);

    const csvContent = [
      headers.join(","),
      ...csvRows.map(row => row.join(","))
    ].join("\n");

    // Download flow
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `data_anggota_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleAdminToggle = () => {
    if (isAdmin) {
      setIsAdmin(false);
    } else {
      setShowAuthModal(true);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === "psht22") { // Default simple password for demo
      setIsAdmin(true);
      setShowAuthModal(false);
      setAdminPassword("");
    } else {
      alert("Password salah!");
    }
  };

  const uniqueRayons = useMemo(() => {
    const rayons = members.map(m => m.rayon);
    return ["Semua", ...Array.from(new Set(rayons))].sort();
  }, [members]);

  const uniqueYears = useMemo(() => {
    const years = members.map(m => m.tahun_disahkan.toString());
    const unique = Array.from(new Set(years));
    return ["Semua", ...unique].sort((a, b) => (b as string).localeCompare(a as string));
  }, [members]);

  const uniqueRantings = useMemo(() => {
    const rantings = members.map(m => m.ranting).filter(Boolean);
    return ["Semua", ...Array.from(new Set(rantings))].sort();
  }, [members]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#E0E0E0] font-sans flex flex-col selection:bg-[#FFD700]/30 transition-colors duration-500">
      {/* Navbar */}
      <header className="h-16 border-b border-[#2A2A2A] flex items-center justify-between px-8 bg-[#111111] sticky top-0 z-40 backdrop-blur-md bg-opacity-95">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-[#FFD700] rounded flex items-center justify-center text-black font-bold border border-white/20 shadow-[0_0_15px_rgba(255,215,0,0.2)]">
            SH
          </div>
          <h1 className="text-xl font-serif tracking-tight">
            Pendataan Anggota <span className="text-[#FFD700] italic">PSHT Ranting Ngantru</span>
          </h1>
        </div>
        
        <div className="flex gap-6 items-center">
          <div className="hidden md:block text-right">
            <p className="text-[9px] uppercase tracking-widest text-gray-500">Status Server</p>
            <p className="text-[9px] text-green-500 font-mono flex items-center justify-end gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              Connected
            </p>
          </div>
          <button 
            onClick={handleAdminToggle}
            className={cn(
              "px-4 py-1.5 text-[10px] font-bold rounded tracking-wider transition-all duration-300 border uppercase",
              isAdmin 
                ? "bg-transparent border-red-500/50 text-red-500 hover:bg-red-500 hover:text-white" 
                : "bg-transparent border-[#FFD700] text-[#FFD700] hover:bg-[#FFD700] hover:text-black"
            )}
          >
            {isAdmin ? "ADMIN LOGOUT" : "ADMIN LOGIN"}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Data Entry Form (Persistent on Desktop) */}
        <aside className="hidden lg:flex w-[400px] flex-shrink-0 border-r border-[#2A2A2A] bg-[#111111] flex-col overflow-y-auto shadow-2xl z-10">
          <div className="p-8 border-b border-[#2A2A2A] flex items-center justify-between">
            <div className="flex flex-col">
              <h2 className="text-xs uppercase tracking-[0.3em] text-[#FFD700] font-bold">
                {editingMember ? "PERBARUI DATA" : "KELOLA DATA BARU"}
              </h2>
              <span className="text-[9px] text-gray-500 uppercase tracking-widest mt-1">Input Data Anggota</span>
            </div>
            {editingMember && (
              <button 
                onClick={() => setEditingMember(null)}
                className="text-gray-600 hover:text-white transition-colors"
                title="Batal Edit"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <div className="p-8">
            <MemberForm 
              member={editingMember} 
              onSuccess={() => { setEditingMember(null); fetchMembers(); }}
              onCancel={() => { setEditingMember(null); }}
            />
          </div>
          <div className="mt-auto p-6 border-t border-[#2A2A2A] bg-black/20">
            <div className="flex items-center gap-3 p-4 rounded-lg bg-[#FFD700]/5 border border-[#FFD700]/10">
              <Info size={20} className="text-[#FFD700] shrink-0" />
              <p className="text-[10px] text-gray-400 leading-relaxed italic">
                Pastikan data yang dimasukkan sudah sesuai dengan Kartu Tanda Anggota (KTA) atau surat pengesahan resmi.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 flex flex-col bg-[#0F0F0F] overflow-y-auto relative">
          {/* Action Bar */}
          <div className="px-8 py-6 border-b border-[#2A2A2A] flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4 bg-[#111111]/50 backdrop-blur-md sticky top-0 z-20">
            <div className="relative w-full xl:w-96 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-[#FFD700] transition-colors" size={16} />
              <input 
                type="text" 
                placeholder="Cari Nama, WA, atau Alamat..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-[#1A1A1A] border border-[#333] rounded-full px-10 py-2.5 text-xs focus:border-[#FFD700] outline-none transition-all placeholder-gray-700 font-medium"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
              <div className="flex items-center bg-[#1A1A1A] rounded-md border border-[#333] px-3 h-10">
                <span className="text-[9px] text-gray-600 mr-2 uppercase tracking-tighter font-bold">Rayon:</span>
                <select 
                  value={filterRayon}
                  onChange={(e) => setFilterRayon(e.target.value)}
                  className="bg-transparent border-none py-1.5 text-[11px] focus:ring-0 cursor-pointer uppercase font-bold text-[#FFD700] outline-none"
                >
                  {uniqueRayons.map(r => <option key={r} value={r} className="bg-[#1A1A1A]">{r}</option>)}
                </select>
              </div>

              <div className="flex items-center bg-[#1A1A1A] rounded-md border border-[#333] px-3 h-10">
                <span className="text-[9px] text-gray-600 mr-2 uppercase tracking-tighter font-bold">Ranting:</span>
                <select 
                  value={filterRanting}
                  onChange={(e) => setFilterRanting(e.target.value)}
                  className="bg-transparent border-none py-1.5 text-[11px] focus:ring-0 cursor-pointer uppercase font-bold text-[#FFD700] outline-none"
                >
                  {uniqueRantings.map(r => <option key={r} value={r} className="bg-[#1A1A1A]">{r}</option>)}
                </select>
              </div>

              <div className="flex items-center bg-[#1A1A1A] rounded-md border border-[#333] px-3 h-10">
                <span className="text-[9px] text-gray-600 mr-2 uppercase tracking-tighter font-bold">Tahun Sah:</span>
                <select 
                  value={filterTahun}
                  onChange={(e) => setFilterTahun(e.target.value)}
                  className="bg-transparent border-none py-1.5 text-[11px] focus:ring-0 cursor-pointer uppercase font-bold text-[#FFD700] outline-none"
                >
                  {uniqueYears.map(y => <option key={y} value={y} className="bg-[#1A1A1A]">{y}</option>)}
                </select>
              </div>

              <button 
                onClick={() => setShowForm(true)}
                className="lg:hidden bg-[#FFD700] text-black px-6 h-10 text-[10px] font-extrabold rounded hover:brightness-110 active:scale-[0.98] transition-all flex items-center gap-2 shadow-lg shadow-[#FFD700]/10 tracking-widest uppercase"
              >
                <Plus size={14} /> TAMBAH
              </button>

              <div className="flex items-center px-4 border-l border-[#2A2A2A] h-10">
                <p className="text-[9px] uppercase tracking-[0.2em] text-gray-600 font-bold">
                  Total <span className="text-white font-mono text-xs ml-1">{members.length}</span>
                </p>
              </div>

              <button 
                onClick={exportToCSV}
                className="bg-[#1A1A1A] text-gray-400 hover:text-[#FFD700] hover:bg-[#222] border border-[#333] px-4 h-10 text-[9px] font-bold rounded flex items-center gap-2 transition-all uppercase tracking-widest"
                title="Ekspor ke CSV"
              >
                <Download size={14} /> CSV
              </button>
            </div>
          </div>

          <div className="flex-1 p-6 xl:p-8">
            <div className="bg-[#151515] rounded-xl border border-[#2A2A2A] overflow-hidden flex flex-col shadow-2xl relative min-h-[600px]">
              {loading && (
                <div className="absolute inset-0 bg-black/40 backdrop-blur-sm z-10 flex items-center justify-center">
                  <div className="w-8 h-8 border-2 border-[#FFD700] border-t-transparent rounded-full animate-spin"></div>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-[#1A1A1A]">
                    <tr className="text-[10px] uppercase tracking-[0.15em] text-[#FFD700] border-b border-[#2A2A2A]">
                      <th className="px-6 py-4 font-semibold">Nama Anggota</th>
                      <th className="px-6 py-4 font-semibold">Rayon</th>
                      <th className="px-6 py-4 font-semibold text-center">Tahun Sah</th>
                      <th className="px-6 py-4 font-semibold">Kontak</th>
                      <th className="px-6 py-4 font-semibold">Alamat / TTL</th>
                      {isAdmin && <th className="px-6 py-4 font-semibold text-right">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody className="text-xs divide-y divide-[#222]">
                    <AnimatePresence mode='popLayout'>
                      {members.length > 0 ? (
                        members.map((member) => (
                          <motion.tr 
                            key={member.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="hover:bg-[#1A1A1A] group transition-colors duration-200"
                          >
                            <td className="px-6 py-5">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#1A1A1A] border border-[#333] flex-shrink-0">
                                  {member.foto_url ? (
                                    <img src={member.foto_url} alt={member.nama} className="w-full h-full object-cover" />
                                  ) : (
                                    <div className="w-full h-full flex items-center justify-center text-gray-700">
                                      <User size={20} />
                                    </div>
                                  )}
                                </div>
                                <div className="flex flex-col">
                                  <span className="font-serif text-sm text-[#E0E0E0] group-hover:text-[#FFD700] transition-colors">{member.nama}</span>
                                  <span className="text-[9px] text-gray-600 uppercase tracking-tighter mt-0.5">{member.ranting}</span>
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-5">
                              <span className="text-gray-400 font-medium">
                                {member.rayon}
                              </span>
                            </td>
                            <td className="px-6 py-5 text-center">
                              <span className="font-mono text-[#FFD700] bg-[#FFD700]/5 px-2 py-0.5 rounded border border-[#FFD700]/10">
                                {member.tahun_disahkan}
                              </span>
                            </td>
                            <td className="px-6 py-5">
                              <a 
                                href={`https://wa.me/${member.no_wa.replace(/\D/g,'')}`} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="text-[#FFD700] hover:underline font-bold flex items-center gap-1.5"
                              >
                                <Phone size={12} className="opacity-70" />
                                {member.no_wa}
                              </a>
                            </td>
                            <td className="px-6 py-5">
                              <div className="flex flex-col gap-1 max-w-[200px]">
                                <span className="text-gray-500 truncate">{member.alamat}</span>
                                <span className="text-[10px] text-gray-600 italic truncate">{member.ttl}</span>
                              </div>
                            </td>
                            {isAdmin && (
                              <td className="px-6 py-5 text-right">
                                <div className="flex items-center justify-end gap-3 translate-x-2 group-hover:translate-x-0 transition-transform duration-300">
                                  <button 
                                    onClick={() => { 
                                      setEditingMember(member); 
                                      if (window.innerWidth < 1024) setShowForm(true);
                                      window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className="text-[#FFD700] hover:underline text-[10px] font-extrabold uppercase tracking-widest"
                                  >
                                    EDIT
                                  </button>
                                  <button 
                                    onClick={() => setMemberToDelete(member)}
                                    className="text-red-500/70 hover:text-red-500 text-[10px] font-extrabold uppercase tracking-widest"
                                  >
                                    HAPUS
                                  </button>
                                </div>
                              </td>
                            )}
                          </motion.tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={isAdmin ? 6 : 5} className="px-6 py-24 text-center">
                            <div className="flex flex-col items-center gap-2 opacity-30">
                              <Users size={40} className="text-gray-600" />
                              <p className="text-[10px] uppercase tracking-[0.2em]">Tidak Ada Anggota Terdaftar</p>
                            </div>
                          </td>
                        </tr>
                      )}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>

      {/* Forms & Modals */}
      <AnimatePresence>
        {memberToDelete && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setMemberToDelete(null)}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-[#111111] border border-red-500/30 p-8 rounded-2xl w-full max-w-sm shadow-[0_0_50px_rgba(239,68,68,0.15)] flex flex-col items-center text-center"
            >
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6">
                <Trash2 className="text-red-500" size={32} />
              </div>
              <h3 className="text-xl font-serif text-white mb-2">Hapus Data?</h3>
              <p className="text-gray-500 text-[11px] uppercase tracking-widest leading-relaxed mb-8">
                Anda akan menghapus data <span className="text-white font-bold">{memberToDelete.nama}</span>. Tindakan ini tidak dapat dibatalkan.
              </p>
              <div className="flex flex-col w-full gap-3">
                <button 
                  onClick={confirmDelete}
                  className="w-full bg-red-500 text-white font-extrabold h-12 rounded-lg hover:bg-red-600 transition-all tracking-[0.2em] text-[10px]"
                >
                  KONFIRMASI HAPUS
                </button>
                <button 
                  onClick={() => setMemberToDelete(null)}
                  className="w-full bg-zinc-900 text-gray-400 font-bold h-10 rounded-lg border border-zinc-800 hover:bg-zinc-800 transition-all text-[9px] tracking-widest"
                >
                  BATALKAN
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-end">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => { setShowForm(false); setEditingMember(null); }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="relative bg-[#111111] w-full max-w-md h-full border-l border-[#2A2A2A] shadow-[-20px_0_50px_rgba(0,0,0,0.5)] flex flex-col"
            >
              <div className="flex items-center justify-between p-8 border-b border-[#2A2A2A]">
                <div className="flex flex-col">
                  <h2 className="text-xs uppercase tracking-[0.3em] text-[#FFD700] font-bold">
                    {editingMember ? "Perbarui Data" : "Kelola Data Baru"}
                  </h2>
                  <span className="text-[9px] text-gray-500 uppercase tracking-widest mt-1">PSHT Ranting Ngantru</span>
                </div>
                <button onClick={() => { setShowForm(false); setEditingMember(null); }} className="text-gray-600 hover:text-white transition-colors">
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-8">
                <MemberForm 
                  member={editingMember} 
                  onSuccess={() => { setShowForm(false); setEditingMember(null); fetchMembers(); }}
                  onCancel={() => { setShowForm(false); setEditingMember(null); }}
                />
              </div>
            </motion.div>
          </div>
        )}

        {showAuthModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
             <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowAuthModal(false)}
              className="absolute inset-0 bg-black/95 backdrop-blur-xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative bg-[#111111] p-10 rounded-2xl border border-[#2A2A2A] w-full max-w-sm shadow-[0_30px_60px_rgba(0,0,0,0.8)]"
            >
              <div className="flex flex-col items-center gap-6 mb-8">
                <div className="w-16 h-16 bg-[#1A1A1A] rounded-full flex items-center justify-center border border-[#333] shadow-inner">
                   <UserCircle className="text-[#FFD700] drop-shadow-[0_0_8px_rgba(255,215,0,0.4)]" size={36} />
                </div>
                <div className="text-center">
                  <h3 className="text-xl font-serif tracking-tight">Otentikasi <span className="text-[#FFD700]">Admin</span></h3>
                  <p className="text-gray-600 text-[10px] uppercase tracking-widest mt-2 font-medium">Keamanan Sistem PSHT</p>
                </div>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase tracking-[0.2em] text-gray-500 font-bold ml-1">Password</label>
                  <input 
                    type="password" 
                    placeholder="••••••••"
                    autoFocus
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full bg-[#1A1A1A] border border-[#333] rounded-lg px-4 py-3.5 text-center font-mono focus:outline-none focus:border-[#FFD700] transition-colors text-[#FFD700]"
                  />
                </div>
                <button className="w-full bg-[#FFD700] text-black font-extrabold py-3.5 rounded-lg transition-all hover:brightness-110 active:scale-95 shadow-xl shadow-[#FFD700]/10 tracking-widest text-xs">
                  VERIFIKASI AKSES
                </button>
                <button type="button" onClick={() => setShowAuthModal(false)} className="w-full text-gray-500 text-[9px] uppercase tracking-[0.3em] font-bold hover:text-white transition-colors mt-2">
                  Kembali ke Beranda
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <footer className="h-10 bg-black border-t border-[#222] flex items-center px-8 justify-between text-[9px] text-gray-600 uppercase tracking-widest">
        <div>© 2026 PSHT Ranting Ngantru - Tulungagung</div>
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1"><span className="w-1 h-1 rounded-full bg-green-500" /> SYSTEM ONLINE</span>
          <span>GAS-v1.2.0</span>
        </div>
      </footer>
    </div>
  );
}

function MemberForm({ member, onSuccess, onCancel }: { 
  member: Member | null; 
  onSuccess: () => void; 
  onCancel: () => void; 
}) {
  const [formData, setFormData] = useState({
    nama: member?.nama || "",
    no_wa: member?.no_wa || "",
    rayon: member?.rayon || "",
    ranting: member?.ranting || "Ngantru",
    tahun_disahkan: member?.tahun_disahkan || new Date().getFullYear(),
    ttl: member?.ttl || "",
    alamat: member?.alamat || "",
    foto_url: member?.foto_url || ""
  });
  const [uploading, setUploading] = useState(false);

  // Sync form state when member prop changes (crucial for Edit button to work correctly)
  useEffect(() => {
    setFormData({
      nama: member?.nama || "",
      no_wa: member?.no_wa || "",
      rayon: member?.rayon || "",
      ranting: member?.ranting || (member ? "" : "Ngantru"),
      tahun_disahkan: member?.tahun_disahkan || new Date().getFullYear(),
      ttl: member?.ttl || "",
      alamat: member?.alamat || "",
      foto_url: member?.foto_url || ""
    });
  }, [member]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('foto', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formDataUpload
      });
      const data = await res.json();
      if (data.url) {
        setFormData(p => ({ ...p, foto_url: data.url }));
      }
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.nama || !formData.rayon || !formData.tahun_disahkan) {
      alert("Harap lengkapi field wajib (Nama, Rayon, Tahun)!");
      return;
    }

    // WhatsApp validation: starts with 62 or 0, only digits
    const waRegex = /^(62|0)[0-9]+$/;
    if (formData.no_wa && !waRegex.test(formData.no_wa)) {
      alert("Format nomor WhatsApp tidak valid! Harus diawali dengan '62' atau '0' dan hanya berisi angka.");
      return;
    }

    try {
      const url = member ? `/api/members/${member.id}` : "/api/members";
      const method = member ? "PUT" : "POST";
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      
      if (res.ok) {
        onSuccess();
      } else {
        const errorData = await res.json();
        alert("Gagal menyimpan data: " + (errorData.error || "Terjadi kesalahan pada server"));
      }
    } catch (err) {
      console.error("Form submission failed", err);
      alert("Terjadi kesalahan saat menghubungi server.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-col items-center gap-4 mb-8">
        <div className="relative group">
          <div className="w-32 h-32 rounded-2xl bg-[#1A1A1A] border border-[#333] overflow-hidden flex items-center justify-center relative shadow-2xl">
            {formData.foto_url ? (
              <img src={formData.foto_url} alt="Profile preview" className="w-full h-full object-cover" />
            ) : (
              <div className="flex flex-col items-center gap-2 text-gray-700">
                <Camera size={32} />
                <span className="text-[10px] uppercase font-bold tracking-widest text-gray-600">No Photo</span>
              </div>
            )}
            
            {uploading && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <div className="w-6 h-6 border-2 border-[#FFD700] border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}
          </div>
          
          <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#FFD700] text-black rounded-lg flex items-center justify-center cursor-pointer shadow-lg hover:scale-105 transition-transform">
            <Upload size={18} />
            <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
          </label>
        </div>
        <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">Foto Profil Warga</p>
      </div>

      <div className="space-y-5">
        <Input 
          label="Nama Lengkap" 
          value={formData.nama} 
          onChange={val => setFormData(p => ({...p, nama: val}))} 
          placeholder="Nama Sesuai KTP / Ijazah"
        />
        
        <div className="grid grid-cols-2 gap-4">
          <Input 
            label="WhatsApp" 
            value={formData.no_wa} 
            onChange={val => setFormData(p => ({...p, no_wa: val}))} 
            placeholder="0812..."
          />
          <Input 
            label="Thn Sah" 
            type="number"
            value={formData.tahun_disahkan.toString()} 
            onChange={val => setFormData(p => ({...p, tahun_disahkan: parseInt(val) || 0}))} 
            placeholder="2023"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input 
            label="Rayon" 
            value={formData.rayon} 
            onChange={val => setFormData(p => ({...p, rayon: val}))} 
            placeholder="Contoh: Mojo"
          />
          <Input 
            label="Ranting" 
            value={formData.ranting} 
            onChange={val => setFormData(p => ({...p, ranting: val}))} 
            placeholder="Contoh: Ngantru"
          />
        </div>

        <Input 
          label="Tempat, Tgl Lahir" 
          value={formData.ttl} 
          onChange={val => setFormData(p => ({...p, ttl: val}))} 
          placeholder="Tulungagung, 01-01-1995"
        />

        <div className="space-y-2">
          <label className="block text-[9px] uppercase tracking-widest text-gray-500 font-bold ml-1">Alamat Domisili</label>
          <textarea 
            rows={3}
            value={formData.alamat}
            onChange={e => setFormData(p => ({...p, alamat: e.target.value}))}
            className="w-full bg-[#1A1A1A] border border-[#333] rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-[#FFD700] transition-all resize-none placeholder-gray-800"
            placeholder="Masukkan alamat lengkap..."
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 pt-6 border-t border-[#2A2A2A]">
        <button 
          type="submit"
          className="w-full bg-[#FFD700] text-black font-extrabold h-14 rounded-lg hover:brightness-110 transition-all shadow-xl shadow-[#FFD700]/10 tracking-[0.2em] text-xs"
        >
          {member ? "SIMPAN PERUBAHAN" : "SIMPAN ANGGOTA BARU"}
        </button>
        <button 
          type="button"
          onClick={onCancel}
          className="w-full bg-transparent border border-gray-700 text-gray-500 font-bold h-10 rounded-lg hover:bg-[#1A1A1A] transition-all text-[10px] tracking-widest"
        >
          BATALKAN PROSES
        </button>
      </div>
    </form>
  );
}

function Input({ label, value, onChange, placeholder, type = "text", readOnly = false }: { 
  label: string; 
  value: string; 
  onChange: (val: string) => void; 
  placeholder?: string;
  type?: string;
  readOnly?: boolean;
}) {
  return (
    <div className="space-y-2">
      <label className="block text-[9px] uppercase tracking-widest text-gray-500 font-bold ml-1">{label}</label>
      <input 
        type={type}
        value={value}
        readOnly={readOnly}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "w-full bg-[#1A1A1A] border border-[#333] rounded-lg px-4 py-3 text-sm focus:outline-none transition-all placeholder-gray-800",
          readOnly ? "opacity-50 cursor-not-allowed border-dashed" : "focus:border-[#FFD700]"
        )}
      />
    </div>
  );
}
