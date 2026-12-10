import { useEffect, useMemo, useState } from 'react'
import L from 'leaflet'
import {
  Circle, CircleMarker, GeoJSON, MapContainer, Marker, Polyline, TileLayer, Tooltip, useMap, useMapEvents,
} from 'react-leaflet'
import { ROTA_RENKLERI, dolulukRengi, sayi, sureRengi } from '../bicim'

const hastaneIkon = L.divIcon({ className: 'ikon ikon-hastane', html: '+', iconSize: [20, 20] })
const yildizIkon = L.divIcon({ className: 'ikon ikon-yildiz', html: '★', iconSize: [26, 26] })
const bayrakIkon = L.divIcon({ className: 'ikon ikon-bayrak', html: '⚑', iconSize: [24, 24] })
const ROTA_ADLARI = ['En iyi rota', '1. alternatif', '2. alternatif']
const BILDIRIM_IKONLARI = Object.fromEntries(['bekliyor', 'onaylandi', 'reddedildi'].map((d) => [
  d, L.divIcon({ className: `ikon ikon-bildirim ${d}`, html: '!', iconSize: [20, 20] })]))
const BILDIRIM_DURUM = { bekliyor: 'bekliyor', onaylandi: 'onaylandı', reddedildi: 'reddedildi' }

// Adres seçilince haritayı oraya kaydırır
function Odak({ odak }) {
  const map = useMap()
  useEffect(() => { if (odak) map.flyTo(odak, 16) }, [odak, map])
  return null
}

const olcumRengi = (o) => (o.kapali ? '#111111' : o.oran >= 2 ? '#d73027' : o.oran >= 1.3 ? '#fdae61' : '#1a9850')

function Tiklama({ onTik }) {
  useMapEvents({ click: (e) => onTik(e.latlng) })
  return null
}

export default function Harita({
  bilgi, yollar, mahalleler, parcaSure, kapali, kritikSet, riskler,
  tahliye, toplanmaSonuc, hastaneSonuc, oneriler, onTik, odak, canliOlcumler, bolumBas, alanlar,
  kirilganMahalleler, kirilganRenk, bildirimler, vurguSet,
}) {
  // Lejant geniş ekranda açık, telefonda kapalı başlar (haritayı kapatmasın)
  const [lejantAcik, setLejantAcik] = useState(() => !window.matchMedia('(max-width: 900px)').matches)
  const renderer = useMemo(() => L.canvas({ tolerance: 4 }), [])
  const kapaliSet = useMemo(() => new Set(kapali), [kapali])
  const araliklar = bilgi.sure_araliklari

  // Her yol parçasının görünümü: kapalı > vurgulanan (hastane erişim yolu) > afet riski > kritik > erişim süresi
  // (stil değişince react-leaflet katmana setStyle uygular; veri yeniden yüklenmez)
  const stil = useMemo(() => (f) => {
    const i = f.properties.i
    if (kapaliSet.has(i)) return { color: '#111111', weight: 5, opacity: 1, dashArray: '6 6' }
    if (vurguSet && vurguSet.has(i)) return { color: '#e66101', weight: 7, opacity: 0.95, dashArray: null }
    if (riskler && riskler[i]) {
      return { color: riskler[i] === 'yüksek' ? '#b2182b' : '#ef8a62', weight: 4, opacity: 0.85, dashArray: null }
    }
    if (kritikSet && kritikSet.has(i)) return { color: '#2166ac', weight: 6, opacity: 0.7, dashArray: null }
    const renk = parcaSure ? sureRengi(parcaSure[i], araliklar) : '#9aa5b1'
    return { color: renk, weight: 2.5, opacity: 0.85, dashArray: null }
  }, [kapaliSet, vurguSet, riskler, kritikSet, parcaSure, araliklar])

  const kirilganStil = useMemo(() => (f) => ({
    stroke: false, fillColor: kirilganRenk?.[f.properties.ad] || '#ffffff', fillOpacity: kirilganRenk?.[f.properties.ad] ? 0.55 : 0,
  }), [kirilganRenk])

  const toplanmaNoktalari = toplanmaSonuc?.alanlar
    ? toplanmaSonuc.alanlar.map((a) => ({
      konum: a.konum, ad: a['Toplanma alanı'], renk: dolulukRengi(a['Doluluk (%)']),
      ipucu: a['Doluluk (%)'] != null
        ? `Gelecek: ${sayi(a['Gelecek nüfus'])} · kapasite: ${sayi(a['Kapasite (kişi)'])} · %${a['Doluluk (%)']}`
        : `Gelecek: ${sayi(a['Gelecek nüfus'])} · alan bilinmiyor`,
    }))
    : bilgi.toplanma.map((t) => ({ konum: t.konum, ad: t.ad, renk: '#1b7837', ipucu: 'Toplanma alanı' }))

  return (
    <div className="harita-kutu">
      <MapContainer center={bilgi.merkez} zoom={14} preferCanvas className="harita">
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap katkıcıları"
        />
        {kirilganMahalleler && kirilganRenk && (
          <GeoJSON key="kirilgan" data={kirilganMahalleler} interactive={false} style={kirilganStil} />
        )}
        {mahalleler && (
          <GeoJSON
            data={mahalleler}
            interactive={false}
            style={{ color: '#555', weight: 1.5, dashArray: '4 4', fill: false }}
            onEachFeature={(f, l) => l.bindTooltip(String(f.properties.ad || '').replace(' Mahallesi', ''),
              { permanent: true, direction: 'center', className: 'mahalle-etiket' })}
          />
        )}
        {yollar && <GeoJSON data={yollar} style={stil} renderer={renderer} interactive={false} />}

        {toplanmaNoktalari.map((t, i) => (
          <CircleMarker key={`t${i}`} center={t.konum} radius={6} pathOptions={{ color: t.renk, fillOpacity: 0.8 }}>
            <Tooltip><b>{t.ad}</b><br />{t.ipucu}</Tooltip>
          </CircleMarker>
        ))}

        {bilgi.hastaneler.map((h) => (
          <Marker key={h.dugum} position={h.konum} icon={hastaneIkon}>
            <Tooltip>{h.ad}</Tooltip>
          </Marker>
        ))}
        {hastaneSonuc?.hastaneler?.map((h) => (
          <CircleMarker key={`hk${h.dugum}`} center={h.konum} radius={16} interactive={false}
            pathOptions={{ color: dolulukRengi(h['Doluluk (%)']), weight: 4, fill: false }} />
        ))}

        {tahliye?.rotalar?.slice().reverse().map((r, ters) => {
          const i = tahliye.rotalar.length - 1 - ters
          return (
            <Polyline key={`r${i}`} positions={r.koordinatlar}
              pathOptions={{ color: ROTA_RENKLERI[i], weight: i === 0 ? 7 : 5, opacity: 0.9, dashArray: i ? '8 6' : null }}>
              <Tooltip sticky>{ROTA_ADLARI[i]}: {r.dakika} dk → {r.hedef}</Tooltip>
            </Polyline>
          )
        })}
        {tahliye?.baslangic && <Marker position={tahliye.baslangic} icon={bayrakIkon} />}

        {oneriler?.oneriler?.map((o, i) => (
          <Marker key={`o${i}`} position={o.konum} icon={yildizIkon}>
            <Tooltip>Önerilen yeni {oneriler.tur === 'acil' ? 'acil servis' : 'toplanma alanı'} #{i + 1}</Tooltip>
          </Marker>
        ))}
        {canliOlcumler?.map((o, i) => (
          <CircleMarker key={`c${i}`} center={o.konum} radius={5}
            pathOptions={{ color: '#ffffff', weight: 1.5, fillColor: olcumRengi(o), fillOpacity: 1 }}>
            <Tooltip>{o.kapali ? 'Kaynak: yol kapalı' : `Şu an ${o.anlik_kmh} km/s · boşken ${o.serbest_kmh} km/s (×${o.oran})`}</Tooltip>
          </CircleMarker>
        ))}
        {bildirimler?.map((b) => (
          <Marker key={`b${b.id}`} position={[b.lat, b.lon]} icon={BILDIRIM_IKONLARI[b.durum] || BILDIRIM_IKONLARI.bekliyor}>
            <Tooltip><b>{b.tur_ad}</b> · {b.yol_adi || 'Adsız yol'} ({BILDIRIM_DURUM[b.durum]}){b.aciklama ? <><br />{b.aciklama}</> : null}</Tooltip>
          </Marker>
        ))}
        <Odak odak={odak} />
        {(alanlar || []).map((a, i) => (
          <Circle key={`a${i}`} center={a.merkez} radius={a.r} interactive={false}
            pathOptions={{ color: '#111111', weight: 1.5, dashArray: '5 5', fillColor: '#111111', fillOpacity: 0.06 }} />
        ))}
        {bolumBas && (
          <CircleMarker center={[bolumBas.lat, bolumBas.lng]} radius={7} interactive={false}
            pathOptions={{ color: '#fff', weight: 2, fillColor: '#b4501a', fillOpacity: 1 }}>
            <Tooltip permanent direction="top" offset={[0, -8]}>Başlangıç</Tooltip>
          </CircleMarker>
        )}
        <Tiklama onTik={onTik} />
      </MapContainer>

      <details className="lejant" open={lejantAcik} onToggle={(e) => setLejantAcik(e.currentTarget.open)}>
        <summary>Hastaneye erişim</summary>
        {araliklar.map((s, i) => (
          <div key={s}><span style={{ color: sureRenginiAl(i) }}>■</span> {i ? araliklar[i - 1] : 0}–{s} dk</div>
        ))}
        <div><span style={{ color: '#d73027' }}>■</span> {araliklar[araliklar.length - 1]}+ dk</div>
        <div><span style={{ color: '#5e3c99' }}>■</span> Erişim yok</div>
        <div><span style={{ color: '#111' }}>■</span> Kapalı yol</div>
        {kritikSet && kritikSet.size > 0 && <div><span style={{ color: '#2166ac' }}>■</span> Kritik yol</div>}
        {riskler && <div><span style={{ color: '#b2182b' }}>■</span> Enkaz riski</div>}
        {vurguSet && vurguSet.size > 0 && <div><span style={{ color: '#e66101' }}>■</span> Hastane erişim yolu</div>}
        {kirilganRenk && <div><span style={{ color: '#cb181d' }}>■</span> Yaşlı nüfus önceliği</div>}
        {bildirimler?.length > 0 && <div><span style={{ color: '#b45309' }}>●</span> Vatandaş bildirimi</div>}
        {canliOlcumler && <div><span style={{ color: '#fdae61' }}>●</span> Canlı ölçüm noktası</div>}
      </details>
    </div>
  )
}

function sureRenginiAl(i) {
  return ['#1a9850', '#a6d96a', '#fdae61', '#d73027'][i]
}
