import { useMemo, useRef, useState } from 'react'
import JSZip from 'jszip'
import { ArrowRight, Check, Download, ImagePlus, LoaderCircle, RefreshCw, ShieldCheck, Sparkles, Upload, X } from 'lucide-react'
import { personas } from './data'
import {pick,tone,type Scene} from './jokes'
import {generateMemePack} from './memeEngine'
import {analyze} from './vision'
import {moods} from './jokes'
import a from './pet0.jpg'
import b from './pet1.jpg'
import c from './pet2.jpg'
const samples=[a,b,c]
import type { MemeResult, PersonaId } from './types'

function App() {
  const inputRef = useRef<HTMLInputElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const [scene,setScene]=useState<Scene|null>(null)
  const [auto,setAuto]=useState<Scene>('亮光')
  const [locks,lock]=useState<number[]>([])
  const [style,layout]=useState('底部大字')
  const [mood,feel]=useState<keyof typeof moods>('嫌弃')
  const [note,report]=useState('')
  const [busy,scan]=useState(false)
  const generation=useRef(0)
  async function recognize(){
    const id=++generation.current
    scan(true);report('首次加载模型较大，照片留在本机。可取消后手选。')
    try{
      const result=await analyze(imageUrl)
      if(id!==generation.current)return
      clear();setScene(result.pose);feel(result.mood)
      report('画面更像「'+result.pose+'」，表情偏「'+result.mood+'」。仅作玩梗参考，可点选纠正。')
    }catch{if(id===generation.current)report('模型未能加载，请手选动作和表情。')}
    finally{if(id===generation.current)scan(false)}
  }
  function stop(){generation.current++;scan(false);report('')}
  const seed=useRef(0)
  function clear(){setResults([]);lock([]);setError('')}
  async function photo(url:string){
    setLoading(true)
    try{
      const im=new Image();im.src=url;await im.decode()
      const c=document.createElement('canvas');c.width=c.height=16
      const ctx=c.getContext('2d')!;ctx.drawImage(im,0,0,16,16)
      const rgb=ctx.getImageData(0,0,16,16).data
      let r=0,g=0,b=0,h=0
      for(let i=0;i<rgb.length;i+=4){r+=rgb[i];g+=rgb[i+1];b+=rgb[i+2];h=(31*h+rgb[i]+rgb[i+1]*3+rgb[i+2])>>>0}
      seed.current=h;setAuto(tone(r/256,g/256,b/256));setScene(null);feel("嫌弃")
      stop();clear();URL.revokeObjectURL(imageUrl);setImageUrl(url)
    }catch{URL.revokeObjectURL(url);setError('图片读取失败，请换一张 JPG 或 PNG')}
    finally{setLoading(false)}
  }
  const [imageUrl, setImageUrl] = useState('')
  const [petName, setPetName] = useState('')
  const [personaId, setPersonaId] = useState<PersonaId>('sassy')
  const [results, setResults] = useState<MemeResult[]>([])
  const [loading, setLoading] = useState(false)
  const [source,setSource]=useState('')
  const [progress, setProgress] = useState('')
  const [error, setError] = useState('')
  const persona = useMemo(() => personas.find((item) => item.id === personaId)!, [personaId])

  function acceptFile(next: File | undefined) {
    if (!next || loading) return
    if (!next.type.startsWith('image/')) return setError('请上传 JPG、PNG 或 WebP 图片')
    if (next.size > 10 * 1024 * 1024) return setError('图片请控制在 10MB 以内')
    void photo(URL.createObjectURL(next))
  }
  async function createPack(one=-1,custom=''){
    if(!imageUrl)return setError('先选一张照片，或试试示例')
    setLoading(true);setError('')
    try{
      setProgress('排版中…')
      const lines=pick(scene||auto,personaId,results.map(x=>x.caption),6,seed.current++,mood)
      let k=0;const captions=lines.map((_,i)=>one>=0?(one===i?custom||lines[0]:results[i].caption):locks.includes(i)?results[i].caption:lines[k++])
      const next=await generateMemePack(imageUrl,captions,petName,persona,style)
      setSource((scene||auto)+' · '+mood+' · '+persona.name+' ｜ 锁定喜欢的句子，再换一组。')
      setResults(next)
      if(!results.length)window.setTimeout(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : '生成失败，请换张照片试试')
    } finally {
      setLoading(false)
      setProgress('')
    }
  }

  function downloadOne(item: MemeResult, index: number) {
    const link = document.createElement('a')
    link.href = item.dataUrl
    link.download = `${petName || '主子'}-嘴替-${index + 1}.png`
    link.click()
  }

  async function downloadPack() {
    const zip = new JSZip()
    for (let index = 0; index < results.length; index += 1) {
      const response = await fetch(results[index].dataUrl)
      zip.file(`${petName || '主子'}-嘴替-${index + 1}.png`, await response.blob())
    }
    const blob = await zip.generateAsync({ type: 'blob' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `${petName || '主子'}的毒舌表情包.zip`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  return (
    <main>
      <nav className="nav shell">
        <a className="brand" href="#top" aria-label="毛语首页">
          <span className="brand-mark">嘴</span>
          <span>毛语<small>MOODPAW</small></span>
        </a>
        <a className="nav-pill" href="#studio">立即开麦 <ArrowRight size={16} /></a>
      </nav>

      <section className="hero shell" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><Sparkles size={15} /> MOODPAW · 中文宠物嘴替</div>
          <h1><em>群里有人</em><br />欠接话<span>。</span></h1>
          <p className="hero-lead">你负责体面，毛孩子负责嘴欠。<br />一张照片，六句让群聊突然安静的回复。</p>
          <a className="primary-button" href="#studio">让主子开麦 <ArrowRight size={19} /></a>
          <div className="trust-row"><span><Check size={16} /> 无需注册</span><span><Check size={16} /> 原图不变脸</span><span><Check size={16} /> 一键打包下载</span></div>
        </div>
        <div className="hero-stage" aria-label="宠物表情包示例">
          <article className="pet-tile tile-cat"><span className="pet-bubble">“你先闭麦”</span><img src={samples[0]} alt="黑白猫" /></article>
          <article className="pet-tile tile-corgi"><span className="pet-bubble">“瓜呢？”</span><img src={samples[1]} alt="边牧" /></article>
          <article className="pet-tile tile-rabbit"><span className="pet-bubble">“你接着装”</span><img src={samples[2]} alt="橘猫" /></article>
          <div className="burst">6张<br /><small>一次出图</small></div>
        </div>
      </section>

      <section className="ticker" aria-hidden="true"><div>阴阳怪气 · 打工人 · 霸道主子 · 绿茶文学 · 长辈群 · 高冷寡言 · 阴阳怪气 · 打工人 · 霸道主子 ·</div></section>

      <section className="studio-section" id="studio">
        <div className="shell studio-shell">
          <div className="section-heading"><span>01</span><div><p>选择照片与语气</p><h2>把麦递给你家主子</h2></div></div>
          <div className="studio-grid">
            <div className="upload-panel panel">
              <div className="panel-label"><span>1</span> 上传主子照片</div>
              {!imageUrl ? (
                <button className="dropzone" onClick={() => inputRef.current?.click()} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); acceptFile(event.dataTransfer.files[0]) }}>
                  <span className="upload-icon"><ImagePlus size={32} /></span>
                  <strong>拖进来，或者点这里</strong>
                  <small>正脸、表情明显，效果最好<br />JPG / PNG / WebP，最大 10MB</small>
                </button>
              ) : (
                <div className="photo-preview">
                  <img src={imageUrl} alt="已上传的宠物" />
                  <button disabled={loading} className="remove-photo" aria-label="移除照片" onClick={() => { stop();clear();URL.revokeObjectURL(imageUrl); setImageUrl(''); setResults([]) }}><X size={18} /></button>
                  <button className="change-photo" onClick={() => inputRef.current?.click()}><RefreshCw size={15} /> 换一张</button>
                </div>
              )}
              <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e=>{acceptFile(e.target.files?.[0]);e.target.value=''}} />
              <div className="picks">表情 {(Object.keys(moods) as (keyof typeof moods)[]).map(x=><button disabled={loading} aria-pressed={x===mood} key={x} onClick={()=>{stop();clear();feel(x)}}>{x}</button>)}</div>
              <div className="picks">排版 {['底部大字','顶部大字','底部白条'].map(x=><button disabled={loading} aria-pressed={x===style} key={x} onClick={()=>{clear();layout(x)}}>{x}</button>)}</div>
              <label className="name-field"><span>文件名前缀</span><input disabled={loading} value={petName} onChange={(event) => {clear();setPetName(event.target.value.slice(0, 10))}} placeholder="比如：煤球" /></label>
              <div className="picks">试试样片 {samples.map((url,i)=><button key={i} disabled={loading} onClick={()=>photo(url)}>{['黑白猫','边牧','橘猫'][i]}</button>)}</div>
               {imageUrl&&<><div className="picks"><button disabled={loading} onClick={busy?stop:recognize}>{busy?'取消识别':'识别姿态与表情'}</button><small>可选 · 首次需联网下载模型</small></div><small role="status">{note}</small></>}
              {imageUrl&&<div className="picks">动作 {([null,'盯人','躺平','干饭','张嘴','背影'] as const).map(x=><button key={x||'auto'} disabled={loading} aria-pressed={scene===x} onClick={()=>{if(scene!==x){stop();clear();setScene(x)}}}>{x||'自动 · '+auto}</button>)}</div>}
              <div className="privacy-note"><ShieldCheck size={16}/>本地配文 · 照片不会上传</div>
            </div>

            <div className="persona-panel panel">
              <div className="panel-label"><span>2</span> 选择主子人格</div>
              <div className="persona-grid">
                {personas.map((item) => (
                  <button disabled={loading} key={item.id} className={`persona-card ${personaId === item.id ? 'active' : ''}`} style={{ '--accent': item.accent } as React.CSSProperties} onClick={() => {if(personaId!==item.id){clear();setPersonaId(item.id)}}}>
                    <span className="persona-emoji">{item.emoji}</span>
                    <span><strong>{item.name}</strong><small>{item.subtitle}</small></span>
                    {personaId === item.id && <span className="selected-check"><Check size={14} /></span>}
                  </button>
                ))}
              </div>
              <div className="persona-quote" style={{ '--accent': persona.accent } as React.CSSProperties}>
                <span>“</span><p>{persona.description}<small>—— {petName || '你家主子'}，即将亲自开麦</small></p>
              </div>
              <button className="generate-button" onClick={()=>createPack()} disabled={loading||busy||locks.length===6}>
                {loading ? <><LoaderCircle className="spin" size={20} /> {progress}</> : <><Sparkles size={20} /> 生成毒舌表情包 <span>免费体验</span></>}
              </button>
              {error && <div className="error-message">{error}</div>}
            </div>
          </div>
        </div>
      </section>

      {results.length > 0 && (
        <section className="results-section" ref={resultRef}>
          <div className="shell">
            <div className="results-top">
              <div className="section-heading light"><span>02</span><div><p>主子说完了</p><h2>{petName || '你家主子'}的毒舌表情包</h2></div></div>
              <button className="download-all" onClick={downloadPack}><Download size={18} /> 整套打包下载</button>
            </div>
            <p role="status" style={{color:"white",marginBottom:16}}>{source}</p>
            <div className="result-grid">
              {results.map((item, index) => (
                <article className="result-card" key={item.id}>
                  <img src={item.dataUrl} alt={item.caption} />
                  <div>
                  <button className="act" disabled={loading} aria-pressed={locks.includes(index)} onClick={()=>lock(locks.includes(index)?locks.filter(x=>x!==index):[...locks,index])}>{locks.includes(index)?'已锁定':'锁定'}</button>
                  <button className="act" disabled={loading||locks.includes(index)} onClick={()=>createPack(index)}>换一句</button>
                  <button className="act" disabled={loading||locks.includes(index)} onClick={()=>{const t=prompt('写一句自己的（最多 20 字）',item.caption)?.trim();if(t&&t!==item.caption)void createPack(index,Array.from(t).slice(0,20).join(''))}}>改字</button>
                  <button onClick={() => downloadOne(item, index)} aria-label={`下载第 ${index + 1} 张`}><Download size={17} /></button></div>
                </article>
              ))}
            </div>
            <div className="result-actions"><button className="again-button" onClick={()=>createPack()} disabled={loading||busy||locks.length===6}><RefreshCw size={17} /> {loading ? "生成中…" : "换一组文案"}</button><p>满意的话，发群里替主子表达一下。</p></div>
          </div>
        </section>
      )}

      <section className="how shell">
        <div className="section-heading"><span>WHY</span><div><p>不是 AI 换脸</p><h2>还是你家那只，<br />只是终于会说人话了。</h2></div></div>
        <div className="how-grid">
          <article><b>01</b><Upload /><h3>上传原图</h3><p>保留主子真实样貌，不生成一只“不太像它”的陌生宠物。</p></article>
          <article><b>02</b><Sparkles /><h3>看图接梗</h3><p>可选本地识别或手动指定动作与表情，搭配六种嘴替风格。</p></article>
          <article><b>03</b><Download /><h3>整套带走</h3><p>六张无边框表情包，单张保存或 ZIP 打包，直接发微信。</p></article>
        </div>
      </section>

      <footer><div className="shell"><div className="brand footer-brand"><span className="brand-mark">嘴</span><span>毛语<small>MOODPAW</small></span></div><p>本产品纯属娱乐。你家主子可能爱你，也可能只是等你开罐头。</p><a href="https://github.com/CageEcho/PET-MOUTHPIECE">基于 PET-MOUTHPIECE ↗</a></div></footer>
    </main>
  )
}

export default App
