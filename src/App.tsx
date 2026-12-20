import { Component, Suspense, lazy, useEffect, useId, useRef, useState } from 'react'
import type { CSSProperties, ReactNode } from 'react'
import DetailsSection from './DetailsSection'
import { Words, useScrollReveals } from './ScrollMotion'

const WatchScene = lazy(() => import('./WatchScene'))
const finishes = [
  { id: 'blue', name: 'Глубокий синий', color: '#0755db', price: 48000 },
  { id: 'silver', name: 'Тёплое серебро', color: '#c1bbaa', price: 48000 },
  { id: 'black', name: 'Мягкий графит', color: '#252b2e', price: 52000 },
]
type Finish = typeof finishes[number]
type CartItem = { id: string; quantity: number }
const money = (price: number) => new Intl.NumberFormat('ru-RU').format(price) + ' ₽'

function Arrow({ down = false, small = false }: { down?: boolean; small?: boolean }) {
  return <svg width={small ? 17 : 22} height={small ? 17 : 22} viewBox="0 0 24 24" fill="none" aria-hidden="true" style={down ? { transform: 'rotate(90deg)' } : undefined}><path d="M4 12h15M13 5l7 7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
}

function Brand({ footer = false }: { footer?: boolean }) {
  return <a className={'brand' + (footer ? ' brand-footer' : '')} href="#top" aria-label="TAKT — в начало"><svg width="31" height="31" viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1.3"/><path d="M16 7v9l6 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><circle cx="16" cy="16" r="1.5" fill="currentColor"/></svg><span>TAKT<span className="brand-dot">®</span></span></a>
}

function WatchPoster({ color = '#0755db' }: { color?: string }) {
  const svgId = useId().replaceAll(':', '')
  return <svg className="watch-poster" viewBox="0 0 420 620" fill="none" role="img" aria-label="Механические часы TAKT с металлическим браслетом"><defs><linearGradient id={`${svgId}-steel`} x1="100" y1="0" x2="290" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#898e91"/><stop offset=".22" stopColor="#e5e5e1"/><stop offset=".45" stopColor="#a3a8a9"/><stop offset=".65" stopColor="#fafbf8"/><stop offset="1" stopColor="#7a8185"/></linearGradient><radialGradient id={`${svgId}-dial`}><stop stopColor={color}/><stop offset="1" stopColor="#101d27"/></radialGradient></defs><g transform="rotate(-15 210 310)"><rect x="151" y="30" width="118" height="560" rx="22" fill={`url(#${svgId}-steel)`}/>{Array.from({length:23},(_,i)=><path key={i} d={`M152 ${50+i*23}h116`} stroke="#747b7d" strokeOpacity=".45"/>)}<circle cx="210" cy="310" r="123" fill={`url(#${svgId}-steel)`}/><circle cx="210" cy="310" r="107" fill={`url(#${svgId}-dial)`}/><circle cx="210" cy="310" r="99" stroke="#c9d0cb" strokeWidth=".6"/>{Array.from({length:12},(_,i)=><path key={i} d="M210 218v11" transform={`rotate(${i*30} 210 310)`} stroke="#e0e4df" strokeWidth={i%3===0?4:2}/>)}<text x="210" y="274" textAnchor="middle" fill="#e2e6e1" fontSize="16" fontFamily="Manrope, sans-serif" letterSpacing="4">TAKT</text><text x="210" y="354" textAnchor="middle" fill="#c1c9c5" fontSize="7" fontFamily="Manrope, sans-serif" letterSpacing="2">AUTOMATIC</text><path d="M210 310l-40-32M210 310l54-46" stroke="#edf0e9" strokeWidth="5" strokeLinecap="round"/><path d="M210 310l-25 63" stroke="#c4d3df" strokeWidth="1.2"/><circle cx="210" cy="310" r="5" fill="#e3e7e1"/><rect x="333" y="295" width="13" height="28" rx="4" fill={`url(#${svgId}-steel)`}/></g></svg>
}

class SceneBoundary extends Component<{ children: ReactNode; color?: string; onError?: () => void }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onError?.() }
  render() { return this.state.failed ? <WatchPoster color={this.props.color}/> : this.props.children }
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])
  return reduced
}

function ProductArt({ finish }: { finish: Finish }) {
  return <div className="product-art" data-product-art={finish.id}><img src={`./form-01-${finish.id}-700.webp`} srcSet={`./form-01-${finish.id}-400.webp 400w, ./form-01-${finish.id}-700.webp 700w`} sizes="(max-width: 700px) 88vw, 28vw" alt={`Часы TAKT Form 01 — ${finish.name.toLowerCase()}`} width="700" height="700" loading="lazy" decoding="async"/></div>
}

export default function App() {
  const [finish, setFinish] = useState(finishes[0])
  const [mounted, setMounted] = useState(false)
  const [sceneEnabled, setSceneEnabled] = useState(false)
  const [sceneReady, setSceneReady] = useState(false)
  const [sceneFailed, setSceneFailed] = useState(false)
  const [progress, setProgress] = useState(0)
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [addition, setAddition] = useState({ id: '', sequence: 0 })
  const added = addition.id
  const [faq, setFaq] = useState<number | null>(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const story = useRef<HTMLElement>(null)
  const sceneProgress = useRef(0)
  const progressBar = useRef<HTMLSpanElement>(null)
  const currentChapter = useRef(0)
  const dialog = useRef<HTMLDialogElement>(null)
  const reduced = useReducedMotion()
  useScrollReveals(reduced)
  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const total = cart.reduce((sum, item) => sum + (finishes.find(f => f.id === item.id)?.price || 0) * item.quantity, 0)
  const chapter = reduced ? 0 : progress < .18 ? 0 : progress < .49 ? 1 : progress < .76 ? 2 : 3
  const chapters = [
    { first: 'Время', second: 'в деталях.', body: 'Механические часы для тех, кто замечает больше. Познакомьтесь с Form 01 — снаружи и изнутри.' },
    { first: 'Продуманы', second: 'до винтика.', body: 'Одна форма. Десятки точных движений. Прокрутите чуть дальше — каждая деталь найдёт своё место.' },
    { first: 'Внутри —', second: 'движение.', body: 'Там, где секунды обретают форму. Загляните под циферблат и проследите за ритмом механизма.' },
    { first: 'Настройтесь', second: 'на своё.', body: 'Три оттенка одного характера. Выберите тот, с которым ваше время звучит по-особенному.' },
  ]

  useEffect(() => {
    setMounted(true)
    try {
      const saved: unknown = JSON.parse(localStorage.getItem('takt-cart') || '[]')
      if (Array.isArray(saved)) setCart(saved.filter((x): x is CartItem => !!x && typeof x === 'object' && finishes.some(f => f.id === x.id) && Number.isInteger(x.quantity) && x.quantity > 0 && x.quantity <= 9))
    } catch { /* storage is optional */ }
  }, [])
  useEffect(() => { if (mounted) { try { localStorage.setItem('takt-cart', JSON.stringify(cart)) } catch { /* storage is optional */ } } }, [cart, mounted])
  useEffect(() => {
    if (sceneEnabled || reduced) return
    const activate = () => {
      if ((story.current?.getBoundingClientRect().bottom || 0) > 0) setSceneEnabled(true)
    }
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const
    events.forEach(event => addEventListener(event, activate, { passive: true }))
    return () => events.forEach(event => removeEventListener(event, activate))
  }, [sceneEnabled, reduced])
  useEffect(() => {
    let frame = 0
    let target = 0
    let previousTime = 0
    const animate = (time: number) => {
      const delta = previousTime ? Math.min((time - previousTime) / 1000, .05) : 1 / 60
      previousTime = time
      const distance = target - sceneProgress.current
      const step = Math.max(-.42 * delta, Math.min(.42 * delta, distance * (1 - Math.exp(-8 * delta))))
      const next = Math.abs(distance) < .0003 ? target : sceneProgress.current + step
      sceneProgress.current = next
      if (progressBar.current) progressBar.current.style.transform = `scaleX(${next})`
      window.dispatchEvent(new Event('takt:scroll'))
      const nextChapter = next < .18 ? 0 : next < .49 ? 1 : next < .76 ? 2 : 3
      if (nextChapter !== currentChapter.current) {
        currentChapter.current = nextChapter
        setProgress(next)
      }
      if (next !== target) frame = requestAnimationFrame(animate)
      else { frame = 0; previousTime = 0 }
    }
    const updateTarget = () => {
      const element = story.current
      if (element) {
        const rect = element.getBoundingClientRect()
        const requested = Math.min(1, Math.max(0, -rect.top / Math.max(1, element.offsetHeight - innerHeight)))
        if (requested > 0 && !reduced) setSceneEnabled(true)
        target = reduced || !sceneReady ? 0 : requested
        if (!frame && target !== sceneProgress.current) frame = requestAnimationFrame(animate)
      }
    }
    updateTarget()
    addEventListener('scroll', updateTarget, { passive: true })
    addEventListener('resize', updateTarget)
    return () => { removeEventListener('scroll', updateTarget); removeEventListener('resize', updateTarget); cancelAnimationFrame(frame) }
  }, [reduced, sceneReady])
  useEffect(() => {
    if (cartOpen && !dialog.current?.open) dialog.current?.showModal()
    if (!cartOpen && dialog.current?.open) dialog.current?.close()
    const previous = document.body.style.overflow
    if (cartOpen) document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [cartOpen])
  useEffect(() => {
    if (!added) return
    const timeout = setTimeout(() => setAddition(current => ({ ...current, id: '' })), 2500)
    return () => clearTimeout(timeout)
  }, [addition.sequence])

  function addToCart(item: Finish) {
    if ((cart.find(x => x.id === item.id)?.quantity || 0) >= 9) return
    setCart(current => {
      const existing = current.find(x => x.id === item.id)
      return existing ? current.map(x => x.id === item.id ? { ...x, quantity: Math.min(9, x.quantity + 1) } : x) : [...current, { id: item.id, quantity: 1 }]
    })
    setAddition(current => ({ id: item.id, sequence: current.sequence + 1 }))
  }
  function changeQuantity(id: string, difference: number) {
    setCart(current => current.map(x => x.id === id ? { ...x, quantity: Math.min(9, x.quantity + difference) } : x).filter(x => x.quantity > 0))
  }

  const faqItems = [
    { q: 'Что такое автоматический механизм?', a: 'Это механические часы, пружина которых заводится от движения руки. Ротор передаёт энергию механизму, и стрелки продолжают свой ход без батарейки.' },
    { q: 'Можно ли купить эти часы?', a: 'TAKT — авторский концепт магазина для портфолио. Часы, цены и коллекция придуманы для демонстрации дизайна. Корзина работает в демо-режиме: оплата и отправка заказов не подключены.' },
    { q: 'Как устроена разборка при скролле?', a: 'Перед вами интерактивная 3D-модель. Прокрутка управляет положением её деталей: можно остановиться в любой момент или собрать часы обратно, вернувшись вверх.' },
  ]

  return <>
    <a className="skip-link" href="#collection">Перейти к коллекции</a>
    <header className={'site-header' + (menuOpen ? ' menu-open' : '')}>
      <Brand/>
      <nav aria-label="Главная навигация"><a href="#collection" onClick={() => setMenuOpen(false)}>Коллекция</a><a href="#inside" onClick={() => setMenuOpen(false)}>Внутри TAKT</a><a href="#approach" onClick={() => setMenuOpen(false)}>Философия</a></nav>
      <div className="header-actions"><span className="header-location">Своё время. Свой ритм.</span><button className="bag-button" onClick={() => setCartOpen(true)} aria-label={`Открыть корзину, товаров: ${totalCount}`}><svg width="20" height="22" viewBox="0 0 24 26" fill="none" aria-hidden="true"><path d="M4 8h16l1 15H3L4 8Z" stroke="currentColor" strokeWidth="1.3"/><path d="M8 9V6a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.3"/></svg><span>{totalCount}</span></button><button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={menuOpen ? 'Закрыть меню' : 'Открыть меню'}><span/><span/></button></div>
    </header>

    <main id="top">
      <section className={'story' + (reduced ? ' story-reduced' : '')} ref={story} aria-label="Исследуйте часы TAKT">
        <div className="story-sticky">
          <div className="hero-topline"><span>Механика, которую хочется рассматривать.</span><span>Form 01 <i>Автоматическая механика</i></span></div>
          <div className="hero-copy">
            {chapters.map((text, i) => <div key={i} className={'chapter-copy' + (chapter === i || (reduced && i === 0) ? ' is-active' : '')} aria-hidden={chapter !== i} inert={chapter !== i}>
              {i === 0 ? <h1>{text.first}<br/><em>{text.second}</em></h1> : <h2>{text.first}<br/><em>{text.second}</em></h2>}
              <p>{text.body}</p>
              {i === 0 || i === 3 ? <div className="hero-cta"><a className="button button-dark" href="#collection">Выбрать свои <Arrow small/></a><span>от {money(48000)}</span></div> : <div className="chapter-caption"><span className="tiny-line"/>{i === 1 ? 'Форма следует за точностью' : 'Каждая секунда начинается здесь'}</div>}
            </div>)}
          </div>
          <div className="hero-model" data-hero-model>
            <div className="model-ground"/>
            <img className={'hero-poster' + (sceneReady && !sceneFailed ? ' poster-hidden' : '')} src={`./hero-${finish.id}-850.webp`} srcSet={`./hero-${finish.id}-500.webp 500w, ./hero-${finish.id}-850.webp 850w`} sizes="(max-width: 700px) 100vw, 57vw" width="850" height="780" alt={`Механические часы TAKT Form 01 — ${finish.name.toLowerCase()}`} fetchPriority="high"/>
            <div className={'scene-canvas' + (sceneReady && !sceneFailed ? ' scene-visible' : '')} aria-hidden="true"><SceneBoundary color={finish.color} onError={() => setSceneFailed(true)}><Suspense fallback={null}>{sceneEnabled && !reduced && <WatchScene progress={0} progressRef={sceneProgress} dialColor={finish.color} reducedMotion={reduced} onReady={() => setSceneReady(true)}/>}</Suspense></SceneBoundary></div>
            {sceneEnabled && !sceneReady && !sceneFailed && <span className="scene-status" role="status">Открываем детали…</span>}
          </div>
          <div className="hero-bottom">
            <a className="scroll-cue" href="#inside"><span className="scroll-icon"><Arrow down small/></span><span>Прокрутите.<br/>Загляните внутрь.</span></a>
            <div className="finish-picker" role="group" aria-label="Цвет циферблата"><div className="swatches">{finishes.map(item => <button key={item.id} className={'swatch' + (finish.id === item.id ? ' selected' : '')} style={{ '--swatch': item.color } as CSSProperties} aria-label={item.name} aria-pressed={finish.id === item.id} onClick={() => setFinish(item)}/>)}</div><span>{finish.name}</span></div>
            <div className="model-index"><span>Form 01</span><span>Три исполнения. Один характер.</span></div>
          </div>
          <div className="story-progress" aria-hidden="true"><span ref={progressBar} style={{ transform: `scaleX(${progress})` }}/></div>
        </div>
        <span id="inside" className="inside-anchor"/>
      </section>

      <div className="material-strip"><p>Механика.<br/><em>Не магия.</em></p><span>Движение руки становится движением стрелок.<br/>В этом простом превращении — весь характер TAKT.</span><a href="#specifications">Разобраться в деталях <Arrow small/></a></div>

      <section className="rhythm section-wrap" aria-label="Свой ритм"><p data-reveal="words"><Words text="Точность."/><br/><Words text="Без суеты."/><br/><em><Words text="В вашем ритме."/></em></p><span data-reveal="rise">Не торопить секунды.<br/>Замечать каждую.</span></section>

      <section className="collection section-wrap" id="collection" tabIndex={-1}>
        <div className="section-heading"><h2 data-reveal="words"><Words text="Один характер."/><br/><em><Words text="Три настроения."/></em></h2><div><p>Время меняется.<br/>Хорошая форма остаётся.</p><span className="collection-count">Коллекция Form 01 / 3 исполнения</span></div></div>
        <div className="product-grid">{finishes.map((item, i) => <article className="product" key={item.id} data-reveal="rise">
          <div className="product-visual"><span className="product-code">FORM 01 / {String(i + 1).padStart(2, '0')}</span><ProductArt finish={item}/><button className="product-quick" aria-label={`Добавить Form 01 ${item.name} в корзину`} onClick={() => addToCart(item)} disabled={(cart.find(x => x.id === item.id)?.quantity || 0) >= 9}>{added === item.id ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12 4 4 10-10" stroke="currentColor" strokeWidth="1.5"/></svg> : <span aria-hidden="true">+</span>}</button></div>
          <div className="product-details"><div><h3>Form 01</h3><p><span style={{ background: item.color }}/>{item.name}</p></div><span className="product-price">{money(item.price)}</span></div>
          <button className="product-add" onClick={() => addToCart(item)} disabled={(cart.find(x => x.id === item.id)?.quantity || 0) >= 9}>{added === item.id ? 'Добавлено в корзину' : 'Добавить в корзину'}<Arrow small/></button>
        </article>)}</div>
        <p className="concept-caption">Коллекция и цены представлены в рамках авторского концепта.</p>
      </section>

      <div id="specifications"><DetailsSection/></div>

      <section className="approach section-wrap" id="approach">
        <div className="approach-intro"><h2 data-reveal="words"><Words text="Пусть мир спешит."/><br/><em><Words text="Вы — в своём темпе."/></em></h2><p>Мы верим в вещи, к которым привязываются.<br/>В точность без суеты. В детали без лишних слов.<br/>И во время, которое принадлежит только вам.</p></div>
        <div className="design-statement"><div className="statement-dial" aria-hidden="true">{Array.from({length:60},(_,i)=><i key={i} className={i%5===0?'hour-mark':''} style={{transform:`rotate(${i*6}deg)`}}/>)}<div className="statement-hand hour-hand"/><div className="statement-hand minute-hand"/><div className="statement-hand second-hand"/><span className="dial-center"/><span className="dial-word">TAKT</span></div><div className="statement-copy"><p data-reveal="words"><Words text="Меньше шума."/><br/><Words text="Больше"/> <em><Words text="смысла."/></em></p><span>Красота механики — в её честности.<br/>Каждая деталь здесь зачем-то нужна.</span><a className="text-link" href="#top">Рассмотреть ближе <Arrow small/></a></div></div>
      </section>

      <section className="questions section-wrap" id="questions"><h2 data-reveal="words"><Words text="Несколько"/><br/><em><Words text="точных ответов."/></em></h2><div className="faq-list">{faqItems.map((item, i) => <div className="faq-item" key={item.q}><h3><button aria-expanded={faq === i} aria-controls={`answer-${i}`} onClick={() => setFaq(faq === i ? null : i)}>{item.q}<span aria-hidden="true">{faq === i ? '−' : '+'}</span></button></h3><div className="faq-answer" id={`answer-${i}`} hidden={faq !== i}><p>{item.a}</p></div></div>)}</div></section>

      <footer className="site-footer section-wrap"><div className="footer-top"><Brand footer/><a className="back-top" href="#top">В начало <Arrow down small/></a></div><div className="footer-motto">Время быть <em>собой.</em></div><div className="footer-bottom"><span>© TAKT, 2026</span><span>Авторский концепт часового магазина</span><span>Дизайн, который можно почувствовать.</span></div></footer>
    </main>

    <div className={'toast' + (added ? ' toast-visible' : '')} role="status" aria-live="polite" inert={!added}><span key={addition.sequence}>{added ? 'Form 01 добавлены в корзину' : ''}</span><button onClick={() => setCartOpen(true)}>Открыть <Arrow small/></button></div>
    <dialog ref={dialog} className="cart-dialog" onCancel={() => setCartOpen(false)} onClose={() => setCartOpen(false)} onClick={event => { if (event.target === event.currentTarget) setCartOpen(false) }} aria-labelledby="cart-title"><div className="cart-panel"><div className="cart-heading"><h2 id="cart-title">Ваш выбор<span>({totalCount})</span></h2><button className="close-button" onClick={() => setCartOpen(false)} aria-label="Закрыть корзину"><span/><span/></button></div>
      {cart.length === 0 ? <div className="cart-empty"><p>Ваше время<br/><em>ещё впереди.</em></p><span>Найдите свои часы в коллекции Form 01.</span><button className="button button-dark" onClick={() => { setCartOpen(false); requestAnimationFrame(() => { const target = document.getElementById('collection'); target?.focus({ preventScroll: true }); target?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' }) }) }}>Посмотреть коллекцию <Arrow small/></button></div> : <><div className="cart-items">{cart.map(item => { const product = finishes.find(f => f.id === item.id)!; return <div className="cart-item" key={item.id}><div className="cart-thumb"><WatchPoster color={product.color}/></div><div className="cart-item-info"><h3>Form 01</h3><p>{product.name}</p><span>{money(product.price)}</span><div className="quantity"><button onClick={() => changeQuantity(item.id, -1)} aria-label={`Убрать одни часы ${product.name}`}>−</button><span aria-label="Количество">{item.quantity}</span><button onClick={() => changeQuantity(item.id, 1)} disabled={item.quantity >= 9} aria-label={`Добавить одни часы ${product.name}`}>+</button></div></div><button className="remove-item" onClick={() => setCart(current => current.filter(x => x.id !== item.id))} aria-label={`Удалить ${product.name} из корзины`}>Удалить</button></div> })}</div><div className="cart-summary"><div><span>Итого</span><strong>{money(total)}</strong></div><p>Это демо-корзина авторского концепта.<br/>Оплата и оформление заказа не подключены.</p><button className="button button-dark" onClick={() => setCartOpen(false)}>Продолжить знакомство <Arrow small/></button></div></>}
    </div></dialog>
  </>
}
