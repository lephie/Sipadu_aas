'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { reportApi, categoryApi } from '../../../../lib/api';
import Topbar from '../../../../components/ui/Topbar';
import dynamic from 'next/dynamic';
import LocationPicker from '../../../../components/ui/LocationPicker';

  const locationPicker = dynamic(
    () => import('../../../../components/ui/LocationPicker'),
    {ssr: false, loading: () => <p className="text-sm text-[#ABABAB]" >Memuat Peta peta petaaaa...</p>}
  )


export default function NewReportPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [form, setForm]   = useState({ category_id: '', title: '', description: '' });
  const [images, setImages] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);
  const [pickedLocation, setPickedLocation] = useState({address: "", lat:"", lng:""});

  useEffect(() => {
    categoryApi.getAll().then(res => setCategories(res.data || []));
  }, []);

  const handleLocationUpdate = (locationData) => {
    setPickedLocation(locationData);
  }

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files).slice(0, 5);
    setImages(files);
    setPreviews(files.map(f => URL.createObjectURL(f)));
  };

  const removeImage = (i) => {
    setImages(prev => prev.filter((_, idx) => idx !== i));
    setPreviews(prev => prev.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category_id) { setError('Pilih kategori laporan.'); return; }
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));

      let locationPayload = pickedLocation.address;
      if(pickedLocation.address){
        const locationPayload = `${pickedLocation.address}|${pickedLocation.lat}|${pickedLocation.lng}`;
        fd.append('location', locationPayload)
      }

      images.forEach(img => fd.append('images', img));
      await reportApi.create(fd);
      router.push('/dashboard/reports?created=1');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="flex flex-col flex-1">
      <Topbar
        title="Buat Laporan Baru"
        actions={
          <Link href="/dashboard/reports" className="btn-ghost">
            <i className="ti ti-arrow-left text-sm" /> Kembali
          </Link>
        }
      />

      <div className="p-6 max-w-2xl">
        <div className="card p-6">
          {error && (
            <div className="bg-[#FEECEC] border border-red-200 text-[#B71C1C] text-sm px-4 py-3 rounded-lg mb-5 flex items-center gap-2">
              <i className="ti ti-alert-circle" /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Kategori</label>
              <select name="category_id" value={form.category_id} onChange={handleChange}
                required className="input">
                <option value="">-- Pilih kategori --</option>
                {categories.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Judul Laporan</label>
              <input type="text" name="title" value={form.title} onChange={handleChange}
                placeholder="Ringkasan singkat masalah yang dilaporkan" required className="input" />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">Deskripsi</label>
              <textarea name="description" value={form.description} onChange={handleChange}
                placeholder="Jelaskan masalah secara detail..." required rows={5}
                className="input resize-none" />
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">
                Lokasi 
              </label>
              <div className="relative">
                <i className="ti ti-map-pin absolute left-3 top-1/2 -translate-y-1/2 text-[#ABABAB]" />
                <input type="text" name="location" value={pickedLocation.address} onChange={handleChange}
                  placeholder="Klik peta dibawah untuk menentukan lokasi " readOnly className="input pl-9" required />
              </div>
              <LocationPicker onLocationPicked={handleLocationUpdate} />
            </div>

            {/* Images */}
            <div>
              <label className="block text-sm font-semibold text-[#2D2D2D] mb-1.5">
                Foto Bukti <span className="text-[#ABABAB] font-normal">(maks. 5 foto)</span>
              </label>
              <label className="flex items-center justify-center gap-2 border-2 border-dashed border-[#E0E0E0]
                rounded-lg p-6 cursor-pointer hover:border-[#FF6B35] hover:bg-[#FFF0E8] transition-colors">
                <i className="ti ti-photo-up text-2xl text-[#ABABAB]" />
                <span className="text-sm text-[#7A7A7A]">Klik untuk upload foto</span>
                <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
              </label>
              {previews.length > 0 && (
                <div className="flex gap-2 mt-3 flex-wrap">
                  {previews.map((src, i) => (
                    <div key={i} className="relative w-20 h-20">
                      <img src={src} alt="" className="w-20 h-20 object-cover rounded-lg border border-[#E0E0E0]" />
                      <button type="button" onClick={() => removeImage(i)}
                        className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center">
                        <i className="ti ti-x" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button type="submit" disabled={loading}
              className="w-full btn-primary justify-center py-2.5 disabled:opacity-60 disabled:cursor-not-allowed">
              {loading
                ? <><i className="ti ti-loader-2 animate-spin" /> Mengirim...</>
                : <><i className="ti ti-send" /> Kirim Laporan</>}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
