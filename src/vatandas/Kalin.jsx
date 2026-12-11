// "**kalın** metin" biçimindeki kısa metinleri kalın kısımlarıyla yazar (çeviri dosyalarındaki uzun metinler için)
export default function Kalin({ metin }) {
  return metin.split('**').map((parca, i) => (i % 2 ? <b key={i}>{parca}</b> : parca))
}
