// Tek bir sayı kartı; fark verilirse artış kırmızı, azalış yeşil
export default function Gosterge({ baslik, deger, fark, aciklama, tersRenk = true }) {
  let sinif = ''
  if (fark !== undefined && fark !== null && fark !== 0) {
    const kotu = tersRenk ? fark > 0 : fark < 0
    sinif = kotu ? 'kotu' : 'iyi'
  }
  return (
    <div className="gosterge" title={aciklama || ''}>
      <div className="g-baslik">{baslik}</div>
      <div className="g-deger">{deger}</div>
      {fark !== undefined && fark !== null && fark !== 0 && (
        <div className={`g-fark ${sinif}`}>{fark > 0 ? '↑' : '↓'} {typeof fark === 'number' ? Math.abs(fark).toLocaleString('tr-TR', { maximumFractionDigits: 1 }) : fark}</div>
      )}
    </div>
  )
}
