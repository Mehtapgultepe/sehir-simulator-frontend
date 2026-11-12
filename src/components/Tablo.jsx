import { SIZLI } from '../bicim'

// Satır listesini tabloya çevirir; sayılar Türkçe biçimlenir
export default function Tablo({ satirlar, gizle = [], enFazla }) {
  if (!satirlar || !satirlar.length) return null
  const sutunlar = Object.keys(satirlar[0]).filter((k) => !SIZLI.has(k) && !gizle.includes(k))
  const liste = enFazla ? satirlar.slice(0, enFazla) : satirlar
  return (
    <div className="tablo-kutu">
      <table>
        <thead>
          <tr>{sutunlar.map((s) => <th key={s}>{s}</th>)}</tr>
        </thead>
        <tbody>
          {liste.map((r, i) => (
            <tr key={i}>
              {sutunlar.map((s) => (
                <td key={s} className={typeof r[s] === 'number' ? 'sag' : ''}>
                  {typeof r[s] === 'number' ? r[s].toLocaleString('tr-TR', { maximumFractionDigits: 5 })
                    : typeof r[s] === 'boolean' ? (r[s] ? 'Evet' : 'Hayır') : (r[s] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
