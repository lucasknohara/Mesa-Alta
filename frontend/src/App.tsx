import { useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  CircleDot,
  CircleHelp,
  ClipboardList,
  Clock3,
  Coffee,
  Copy,
  ExternalLink,
  Eye,
  FolderPlus,
  Heart,
  House,
  LayoutDashboard,
  Lightbulb,
  Link2,
  MapPin,
  Moon,
  PackagePlus,
  Pause,
  Pencil,
  Play,
  Plus,
  Receipt,
  Search,
  Settings2,
  ShoppingBag,
  Sparkles,
  Sprout,
  Store,
  Sun,
  Tag,
  Trash2,
  Truck,
  UtensilsCrossed,
  Wallet,
  X,
  type LucideIcon,
} from 'lucide-react'

type Page = 'inicio' | 'pedidos' | 'cardapio' | 'loja'
type Product = {
  id: number
  name: string
  description: string
  category: string
  price: number
  emoji: string
  available: boolean
}
type ProductDraft = Omit<Product, 'id'>
type OrderStatus = 'Aguardando' | 'Preparando' | 'Pronto' | 'Saiu para entrega' | 'Concluído' | 'Cancelado'
type Order = {
  code: string
  customer: string
  phone: string
  items: string
  total: number
  status: OrderStatus
  time: string
}
type StoreSettings = {
  name: string
  address: string
  delivery: boolean
  pickup: boolean
  deliveryFee: string
  description: string
}

const initialProducts: Product[] = [
  { id: 1, name: 'Smash da Casa', description: 'Pão brioche, dois smash burgers, queijo e molho da casa.', category: 'Hambúrgueres', price: 28.9, emoji: '🍔', available: true },
  { id: 2, name: 'Batata crocante', description: 'Porção de batatas douradinhas com páprica.', category: 'Acompanhamentos', price: 17, emoji: '🍟', available: true },
  { id: 3, name: 'Combo boa pedida', description: 'Smash da casa + batata + bebida gelada.', category: 'Combos', price: 42.9, emoji: '🍔', available: true },
  { id: 4, name: 'Milk-shake de chocolate', description: 'Cremoso, feito com chocolate de verdade.', category: 'Bebidas', price: 19.9, emoji: '🥤', available: false },
  { id: 5, name: 'Burger barbecue', description: 'Burger artesanal, cheddar, cebola crispy e barbecue.', category: 'Hambúrgueres', price: 32.5, emoji: '🍔', available: true },
  { id: 6, name: 'Anéis de cebola', description: 'Porção sequinha e crocante para compartilhar.', category: 'Acompanhamentos', price: 16.5, emoji: '🧅', available: true },
]

const initialOrders: Order[] = [
  { code: '#MA-1048', customer: 'Mariana Costa', phone: '(11) 98888-1111', items: '2 Smash da Casa', total: 57.8, status: 'Preparando', time: '12:42' },
  { code: '#MA-1047', customer: 'Pedro Henrique', phone: '(11) 97777-2222', items: '1 Combo boa pedida + 1 Batata crocante', total: 59.9, status: 'Aguardando', time: '12:35' },
  { code: '#MA-1046', customer: 'Camila Oliveira', phone: '(11) 96666-3333', items: '1 Smash da Casa', total: 28.9, status: 'Pronto', time: '12:21' },
]

const initialStore: StoreSettings = {
  name: 'Hamburgueria da Ana',
  address: 'Rua das Flores, 120 · São Paulo, SP',
  delivery: true,
  pickup: true,
  deliveryFee: '6,00',
  description: 'Hambúrguer artesanal feito com carinho e ingredientes fresquinhos.',
}

const money = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const orderStatuses: OrderStatus[] = ['Aguardando', 'Preparando', 'Pronto', 'Saiu para entrega', 'Concluído', 'Cancelado']

function App() {
  const [page, setPage] = useState<Page>('inicio')
  const [storeOpen, setStoreOpen] = useState(true)
  const [products, setProducts] = useState<Product[]>(initialProducts)
  const [categoryList, setCategoryList] = useState(['Hambúrgueres', 'Acompanhamentos', 'Combos', 'Bebidas'])
  const [category, setCategory] = useState('Tudo')
  const [search, setSearch] = useState('')
  const [productModal, setProductModal] = useState<Product | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)
  const [categoryModal, setCategoryModal] = useState(false)
  const [storeModal, setStoreModal] = useState(false)
  const [store, setStore] = useState<StoreSettings>(initialStore)
  const [orders, setOrders] = useState<Order[]>(initialOrders)
  const [orderFilter, setOrderFilter] = useState('Todos')
  const [orderSearch, setOrderSearch] = useState('')
  const [orderModal, setOrderModal] = useState<Order | null>(null)
  const [manualOrderModal, setManualOrderModal] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [helpOpen, setHelpOpen] = useState(false)
  const [notice, setNotice] = useState('')

  const categories = useMemo(() => ['Tudo', ...categoryList], [categoryList])
  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === 'Tudo' || product.category === category
    const matchesSearch = `${product.name} ${product.description}`.toLowerCase().includes(search.toLowerCase())
    return matchesCategory && matchesSearch
  }), [products, category, search])

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const matchesFilter = orderFilter === 'Todos' || order.status === orderFilter
    const matchesSearch = `${order.code} ${order.customer} ${order.phone}`.toLowerCase().includes(orderSearch.toLowerCase())
    return matchesFilter && matchesSearch
  }), [orders, orderFilter, orderSearch])

  const showNotice = (message: string) => {
    setNotice(message)
    window.setTimeout(() => setNotice(''), 3000)
  }

  const toggleProduct = (id: number) => {
    const product = products.find((item) => item.id === id)
    if (!product) return
    setProducts((current) => current.map((item) => item.id === id ? { ...item, available: !item.available } : item))
    showNotice(product.available ? `${product.name} foi pausado do cardápio.` : `${product.name} voltou para o cardápio!`)
  }

  const saveProduct = (draft: ProductDraft) => {
    if (productModal && productModal !== 'new') {
      setProducts((current) => current.map((item) => item.id === productModal.id ? { ...draft, id: productModal.id } : item))
      showNotice('Produto atualizado com sucesso!')
    } else {
      setProducts((current) => [{ ...draft, id: Math.max(0, ...current.map((item) => item.id)) + 1 }, ...current])
      showNotice('Produto adicionado ao cardápio! ✨')
    }
    if (!categoryList.includes(draft.category)) setCategoryList((current) => [...current, draft.category])
    setProductModal(null)
  }

  const confirmDelete = () => {
    if (!deleting) return
    setProducts((current) => current.filter((item) => item.id !== deleting.id))
    showNotice(`${deleting.name} foi removido do cardápio.`)
    setDeleting(null)
  }

  const toggleStore = () => {
    setStoreOpen((current) => !current)
    showNotice(storeOpen ? 'Loja fechada. Novos pedidos estão pausados.' : 'Loja aberta! Pode receber pedidos 🎉')
  }

  const saveStore = (updated: StoreSettings) => {
    setStore(updated)
    setStoreModal(false)
    showNotice('Informações da loja atualizadas!')
  }

  const addCategory = (name: string) => {
    if (categoryList.some((item) => item.toLowerCase() === name.toLowerCase())) {
      showNotice('Essa categoria já existe. Escolha outro nome. ⚠️')
      setCategoryModal(false)
      return
    }
    setCategoryList((current) => [...current, name])
    setCategory(name)
    showNotice(`Categoria “${name}” criada!`)
    setCategoryModal(false)
  }

  const changeOrderStatus = (code: string, status: OrderStatus) => {
    setOrders((current) => current.map((order) => order.code === code ? { ...order, status } : order))
    setOrderModal((current) => current?.code === code ? { ...current, status } : current)
    showNotice(`Pedido ${code} atualizado para ${status.toLowerCase()}.`)
  }

  const addManualOrder = (customer: string, phone: string, product: Product, quantity: number) => {
    const nextNumber = Math.max(1048, ...orders.map((order) => Number(order.code.replace('#MA-', '')) || 0)) + 1
    const newOrder: Order = {
      code: `#MA-${nextNumber}`,
      customer,
      phone,
      items: `${quantity}x ${product.name}`,
      total: product.price * quantity,
      status: 'Aguardando',
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
    }
    setOrders((current) => [newOrder, ...current])
    setManualOrderModal(false)
    setPage('pedidos')
    setOrderFilter('Todos')
    showNotice(`Pedido ${newOrder.code} criado!`)
  }

  const copyStoreLink = async () => {
    const link = 'https://mesa-alta.com/ana-hamburgueria'
    try {
      await navigator.clipboard.writeText(link)
      showNotice('Link copiado! É só compartilhar com seus clientes.')
    } catch {
      showNotice(link)
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-lockup">
          <div className="brand-mark"><Sparkles size={23} strokeWidth={1.8} /></div>
          <div><div className="brand-name">mesa alta<span>.</span></div><div className="brand-caption">seu negócio, mais leve</div></div>
        </div>

        <div className="side-label">SEU ESPAÇO</div>
        <nav className="main-nav" aria-label="Navegação principal">
          <NavButton active={page === 'inicio'} onClick={() => setPage('inicio')} icon={LayoutDashboard} label="Visão geral" />
          <NavButton active={page === 'pedidos'} onClick={() => setPage('pedidos')} icon={ClipboardList} label="Pedidos" count={String(orders.filter((order) => order.status === 'Aguardando').length)} />
          <NavButton active={page === 'cardapio'} onClick={() => setPage('cardapio')} icon={UtensilsCrossed} label="Meu cardápio" />
          <NavButton active={page === 'loja'} onClick={() => setPage('loja')} icon={Store} label="Minha loja" />
        </nav>

        <div className="sidebar-tip">
          <div className="tip-spark"><Sparkles size={22} /></div>
          <strong>Um passo de cada vez.</strong>
          <p>Seu cantinho está ficando cada vez mais com a sua cara.</p>
          <span>Feito para facilitar :)</span>
        </div>

        <div className="profile-mini">
          <div className="avatar">AC</div>
          <div className="profile-copy"><strong>Ana Costa</strong><span>{store.name}</span></div>
          <button className="help-mini" onClick={() => setHelpOpen(true)} aria-label="Abrir ajuda"><CircleHelp size={16} /></button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb">Meu espaço <span>/</span> {pageTitle(page)}</div>
          <div className="top-actions">
            <button className="preview-link" onClick={() => setPreviewOpen(true)}><ExternalLink size={14} /><span>Ver minha loja</span></button>
            <div className={`store-state ${storeOpen ? 'is-open' : 'is-closed'}`}>
              <span className="state-dot" />
              <span>{storeOpen ? 'Loja aberta' : 'Loja fechada'}</span>
              <button className="state-toggle" onClick={toggleStore}>{storeOpen ? 'Fechar' : 'Abrir'}</button>
            </div>
            <button className="top-help" onClick={() => setHelpOpen(true)} aria-label="Ajuda"><CircleHelp size={16} /></button>
            <div className="top-avatar">AC</div>
          </div>
        </header>

        <div className="page-content">
          {page === 'inicio' && <Dashboard storeOpen={storeOpen} orders={orders} onToggleStore={toggleStore} onGoMenu={() => setPage('cardapio')} onGoOrders={() => setPage('pedidos')} onNewProduct={() => setProductModal('new')} onNewOrder={() => setManualOrderModal(true)} onPreview={() => setPreviewOpen(true)} onGoStore={() => setPage('loja')} />}
          {page === 'pedidos' && <OrdersPage orders={filteredOrders} filter={orderFilter} setFilter={setOrderFilter} search={orderSearch} setSearch={setOrderSearch} onNewOrder={() => setManualOrderModal(true)} onOpenOrder={setOrderModal} onChangeStatus={changeOrderStatus} />}
          {page === 'cardapio' && <MenuPage products={filteredProducts} allProducts={products} categories={categories} category={category} setCategory={setCategory} search={search} setSearch={setSearch} onToggle={toggleProduct} onCreate={() => setProductModal('new')} onEdit={setProductModal} onDelete={setDeleting} onNewCategory={() => setCategoryModal(true)} />}
          {page === 'loja' && <StorePage storeOpen={storeOpen} store={store} onToggleStore={toggleStore} onEdit={() => setStoreModal(true)} onCopyLink={copyStoreLink} onPreview={() => setPreviewOpen(true)} />}
        </div>
      </main>

      {productModal && <ProductModal product={productModal === 'new' ? null : productModal} categories={categoryList} onClose={() => setProductModal(null)} onSave={saveProduct} />}
      {deleting && <DeleteModal product={deleting} onCancel={() => setDeleting(null)} onConfirm={confirmDelete} />}
      {categoryModal && <CategoryModal onClose={() => setCategoryModal(false)} onSave={addCategory} />}
      {storeModal && <StoreSettingsModal store={store} onClose={() => setStoreModal(false)} onSave={saveStore} />}
      {manualOrderModal && <ManualOrderModal products={products.filter((product) => product.available)} onClose={() => setManualOrderModal(false)} onSave={addManualOrder} />}
      {orderModal && <OrderDetailsModal order={orderModal} onClose={() => setOrderModal(null)} onChangeStatus={changeOrderStatus} />}
      {previewOpen && <StorePreviewModal store={store} storeOpen={storeOpen} products={products} onClose={() => setPreviewOpen(false)} />}
      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} onNavigate={(nextPage) => { setPage(nextPage); setHelpOpen(false) }} />}
      {notice && <div className="toast"><CheckCircle2 size={17} />{notice}</div>}
    </div>
  )
}

function pageTitle(page: Page) {
  return ({ inicio: 'Visão geral', pedidos: 'Pedidos', cardapio: 'Meu cardápio', loja: 'Minha loja' })[page]
}

function NavButton({ active, onClick, icon: Icon, label, count }: { active: boolean; onClick: () => void; icon: LucideIcon; label: string; count?: string }) {
  return <button className={`nav-item ${active ? 'active' : ''}`} onClick={onClick}><span className="nav-icon"><Icon size={19} strokeWidth={1.9} /></span><span>{label}</span>{count && Number(count) > 0 && <span className="nav-count">{count}</span>}</button>
}

function Dashboard({ storeOpen, orders, onToggleStore, onGoMenu, onGoOrders, onNewProduct, onNewOrder, onPreview, onGoStore }: {
  storeOpen: boolean; orders: Order[]; onToggleStore: () => void; onGoMenu: () => void; onGoOrders: () => void; onNewProduct: () => void; onNewOrder: () => void; onPreview: () => void; onGoStore: () => void
}) {
  const todayOrders = 15 + orders.length
  const todayLabel = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' }).toLocaleUpperCase('pt-BR')
  const latestOrders = orders.slice(0, 3)
  return <>
    <div className="welcome-row">
      <div><div className="eyebrow">{todayLabel}</div><h1>Oi, Ana! <span className="wave inline-icon"><Sun size={23} strokeWidth={1.8} /></span></h1><p className="page-subtitle">Bora deixar o dia render? Aqui está o resumo da sua loja.</p></div>
      <div className="day-pill"><Coffee size={15} /> Um bom dia começa por aqui</div>
    </div>

    <section className={`store-banner ${storeOpen ? 'banner-open' : 'banner-closed'}`}>
      <div className="banner-illustration">{storeOpen ? <House size={34} strokeWidth={1.6} /> : <Moon size={34} strokeWidth={1.6} />}</div>
      <div className="banner-copy"><div className="banner-kicker">{storeOpen ? 'TUDO PRONTO POR AÍ?' : 'SUA LOJA ESTÁ EM PAUSA'}</div><h2>{storeOpen ? 'Sua loja está aberta!' : 'Sua loja está fechada.'}</h2><p>{storeOpen ? 'Pode receber pedidos. Deixa que a gente organiza tudo por aqui.' : 'Ninguém consegue fazer novos pedidos enquanto ela estiver fechada.'}</p></div>
      <button className="banner-button" onClick={onToggleStore}>{storeOpen ? 'Fechar minha loja' : 'Abrir minha loja'} <ArrowRight size={15} /></button>
      <div className="banner-decoration"><Sparkles size={150} strokeWidth={0.8} /></div>
    </section>

    <div className="section-heading"><div><h2>Como estão as coisas?</h2><p>Um resumão do movimento de hoje.</p></div><span className="updated-tag"><CircleDot size={11} /> Atualizado agora</span></div>
    <section className="stats-grid">
      <StatCard icon={Receipt} label="Pedidos de hoje" value={String(todayOrders)} note="12% acima de ontem" tone="mint" />
      <StatCard icon={Wallet} label="Vendas de hoje" value="R$ 684,50" note="Você está indo bem!" tone="peach" />
      <StatCard icon={Clock3} label="Tempo médio" value="24 min" note="Dentro do esperado" tone="lilac" />
    </section>

    <section className="dashboard-lower">
      <div className="panel orders-panel">
        <div className="panel-heading"><div><h3>Pedidos chegando <span className="live-dot" /></h3><p>Olha só quem pediu uma delícia hoje.</p></div><button className="text-action" onClick={onGoOrders}>Ver todos <ArrowRight size={12} /></button></div>
        <div className="order-list">
          {latestOrders.length === 0 ? <div className="empty-state compact"><div>🎈</div><h3>Seu próximo pedido começa aqui</h3><p>Quando chegar um pedido, ele aparece nesta lista.</p></div> : latestOrders.map((order) => <div className="order-row" key={order.code}><div className="order-bag"><ShoppingBag size={17} strokeWidth={1.8} /></div><div className="order-info"><strong>{order.customer}</strong><span>{order.code} · {order.items} · {order.time}</span></div><div className="order-trailing"><strong>{money(order.total)}</strong><Status status={order.status} /></div></div>)}
        </div>
      </div>
      <div className="panel shortcuts-panel">
        <div className="panel-heading"><div><h3>O que vamos fazer?</h3><p>Seus atalhos para ganhar tempo.</p></div><span className="spark-small"><Sparkles size={19} /></span></div>
        <button className="shortcut" onClick={onNewOrder}><span className="shortcut-icon purple"><Plus size={19} /></span><span><strong>Registrar pedido</strong><small>Anotar um pedido que chegou por fora</small></span><ChevronRight size={16} /></button>
        <button className="shortcut" onClick={onNewProduct}><span className="shortcut-icon green"><PackagePlus size={17} /></span><span><strong>Adicionar produto</strong><small>Colocar uma novidade no cardápio</small></span><ChevronRight size={16} /></button>
        <button className="shortcut" onClick={onPreview}><span className="shortcut-icon yellow"><Eye size={17} /></span><span><strong>Ver como o cliente vê</strong><small>Conferir sua vitrine online</small></span><ChevronRight size={16} /></button>
        <button className="shortcut" onClick={onGoStore}><span className="shortcut-icon peach"><Settings2 size={17} /></span><span><strong>Arrumar minha loja</strong><small>Endereço, entrega e informações</small></span><ChevronRight size={16} /></button>
      </div>
    </section>
    <section className="dashboard-bottom-note"><span><Sprout size={21} /></span><div><strong>Uma dica para hoje</strong><p>Deixe os produtos mais pedidos sempre disponíveis e pause rapidinho o que acabou.</p></div><button className="text-action" onClick={onGoMenu}>Cuidar do cardápio <ArrowRight size={12} /></button></section>
  </>
}

function StatCard({ icon: Icon, label, value, note, tone }: { icon: LucideIcon; label: string; value: string; note: string; tone: string }) {
  return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19} strokeWidth={1.8} /></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>
}

function Status({ status }: { status: OrderStatus }) {
  const className = status === 'Preparando' ? 'preparing' : status === 'Aguardando' ? 'waiting' : status === 'Pronto' ? 'ready' : status === 'Cancelado' ? 'cancelled' : status === 'Concluído' ? 'completed' : 'delivery'
  return <span className={`status-pill ${className}`}>{status}</span>
}

function MenuPage({ products, allProducts, categories, category, setCategory, search, setSearch, onToggle, onCreate, onEdit, onDelete, onNewCategory }: {
  products: Product[]; allProducts: Product[]; categories: string[]; category: string; setCategory: (value: string) => void; search: string; setSearch: (value: string) => void; onToggle: (id: number) => void; onCreate: () => void; onEdit: (product: Product) => void; onDelete: (product: Product) => void; onNewCategory: () => void
}) {
  const availableCount = allProducts.filter((product) => product.available).length
  const pausedCount = allProducts.length - availableCount
  return <>
    <div className="page-title-row"><div><div className="eyebrow">DO SEU JEITO, NO SEU TEMPO</div><h1>Seu cardápio <span className="title-icon"><UtensilsCrossed size={23} strokeWidth={1.8} /></span></h1><p className="page-subtitle">Tudo o que tem de gostoso por aí, organizado em um só lugar.</p></div><div className="title-actions"><button className="secondary-button" onClick={onNewCategory}><FolderPlus size={15} /> Nova categoria</button><button className="primary-button" onClick={onCreate}><Plus size={16} /> Adicionar produto</button></div></div>
    <div className="menu-summary"><div className="menu-summary-emoji"><UtensilsCrossed size={19} /></div><div><strong>Seu cardápio tem {allProducts.length} produtos</strong><span>{availableCount} disponíveis para pedir · {pausedCount} pausados</span></div><div className="summary-progress"><div className="progress-track"><div style={{ width: `${allProducts.length ? (availableCount / allProducts.length) * 100 : 0}%` }} /></div><small>{availableCount} de {allProducts.length} ativos</small></div></div>
    <div className="menu-toolbar"><div className="category-tabs">{categories.map((item) => <button key={item} className={`category-tab ${category === item ? 'selected' : ''}`} onClick={() => setCategory(item)}>{item}</button>)}</div><label className="search-box"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar produto..." /></label></div>
    <div className="products-heading"><h2>Seus produtos <span>{products.length}</span></h2><span className="helper-text">Pausar esconde o produto da vitrine, sem apagar suas informações.</span></div>
    {products.length === 0 ? <div className="empty-state"><div>🧺</div><h3>Nenhum produto por aqui</h3><p>Tente outra busca ou categoria, ou adicione um produto novo.</p><button className="primary-button" onClick={onCreate}><Plus size={16} /> Adicionar produto</button></div> : <div className="products-grid">{products.map((product) => <ProductCard key={product.id} product={product} onToggle={() => onToggle(product.id)} onEdit={() => onEdit(product)} onDelete={() => onDelete(product)} />)}</div>}
    <div className="menu-footnote"><Heart size={15} /> <span>Sem pressa: você pode pausar e reativar qualquer produto quando quiser. As mudanças aparecem no cardápio dos clientes.</span></div>
  </>
}

function ProductCard({ product, onToggle, onEdit, onDelete }: { product: Product; onToggle: () => void; onEdit: () => void; onDelete: () => void }) {
  return <article className={`product-card ${!product.available ? 'product-paused' : ''}`}>
    <div className={`product-art ${product.category === 'Bebidas' ? 'art-blue' : product.category === 'Acompanhamentos' ? 'art-yellow' : product.category === 'Combos' ? 'art-pink' : 'art-green'}`}><span>{product.emoji}</span><small>{product.available ? 'NO CARDÁPIO' : 'PAUSADO'}</small></div>
    <div className="product-content"><div className="product-topline"><span className="product-category">{product.category}</span><span className={`availability-tag ${product.available ? 'available' : 'paused'}`}><i />{product.available ? 'Disponível' : 'Pausado'}</span></div><h3>{product.name}</h3><p>{product.description}</p><div className="product-bottom"><strong>{money(product.price)}</strong><button className={`pause-button ${product.available ? '' : 'resume'}`} onClick={onToggle}>{product.available ? <><Pause size={13} /> Pausar item</> : <><Play size={13} /> Ativar item</>}</button></div><div className="product-actions"><button onClick={onEdit}><Pencil size={13} /> Editar</button><span /><button className="delete-action" onClick={onDelete}><Trash2 size={13} /> Excluir</button></div></div>
  </article>
}

function ProductModal({ product, categories, onClose, onSave }: { product: Product | null; categories: string[]; onClose: () => void; onSave: (draft: ProductDraft) => void }) {
  const [name, setName] = useState(product?.name ?? '')
  const [description, setDescription] = useState(product?.description ?? '')
  const [category, setCategory] = useState(product?.category ?? categories[0] ?? 'Hambúrgueres')
  const [price, setPrice] = useState(product?.price.toString().replace('.', ',') ?? '')
  const [emoji, setEmoji] = useState(product?.emoji ?? '🍔')
  const [available, setAvailable] = useState(product?.available ?? true)
  const [error, setError] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsedPrice = Number(price.replace(',', '.'))
    if (!name.trim() || !description.trim() || !Number.isFinite(parsedPrice) || parsedPrice <= 0) {
      setError('Confira o nome, a descrição e um preço válido.')
      return
    }
    onSave({ name: name.trim(), description: description.trim(), category, price: parsedPrice, emoji, available })
  }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><form className="modal-card" onSubmit={submit}>
    <div className="modal-head"><div><div className="eyebrow">CAPRICHE NOS DETALHES</div><h2>{product ? 'Editar produto' : 'Novo produto'} <span>✨</span></h2><p>Deixe tudo prontinho para seus clientes.</p></div><button type="button" className="modal-close" onClick={onClose} aria-label="Fechar"><X size={17} /></button></div>
    <label className="form-label">Nome do produto<input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex.: Burger da casa" /></label>
    <label className="form-label">Descrição<textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={3} placeholder="Conte o que deixa esse produto especial..." /></label>
    <div className="form-two"><label className="form-label">Categoria<select value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select></label><label className="form-label">Preço (R$)<input value={price} onChange={(event) => setPrice(event.target.value)} placeholder="0,00" inputMode="decimal" /></label></div>
    <div className="form-two"><div className="form-label">Carinha do produto<div className="emoji-choices">{['🍔', '🍟', '🥤', '🍕', '🌮', '🍰', '🥗', '🍗', '🧋', '🥪'].map((item) => <button type="button" key={item} className={emoji === item ? 'emoji-selected' : ''} onClick={() => setEmoji(item)}>{item}</button>)}</div></div><div className="availability-setting"><div><strong>Disponível no cardápio</strong><small>Você pode pausar quando quiser.</small></div><button type="button" className={`switch ${available ? 'on' : ''}`} onClick={() => setAvailable((current) => !current)} aria-label="Alternar disponibilidade"><span /></button></div></div>
    {error && <div className="form-error">{error}</div>}
    <div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button type="submit" className="primary-button"><Check size={15} /> {product ? 'Salvar alterações' : 'Adicionar ao cardápio'}</button></div>
  </form></div>
}

function DeleteModal({ product, onCancel, onConfirm }: { product: Product; onCancel: () => void; onConfirm: () => void }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onCancel() }}><div className="confirm-card"><div className="confirm-emoji"><Trash2 size={25} /></div><button className="modal-close confirm-close" onClick={onCancel} aria-label="Fechar"><X size={17} /></button><h2>Vamos tirar do cardápio?</h2><p>O produto <strong>{product.name}</strong> será excluído. Essa ação não pode ser desfeita.</p><div className="modal-footer"><button className="secondary-button" onClick={onCancel}>Deixa pra lá</button><button className="danger-button" onClick={onConfirm}>Sim, excluir</button></div></div></div>
}

function CategoryModal({ onClose, onSave }: { onClose: () => void; onSave: (name: string) => void }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (name.trim().length < 2) { setError('Dê um nome para a categoria.'); return }
    onSave(name.trim())
  }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><form className="modal-card small-modal" onSubmit={submit}>
    <div className="modal-head"><div><div className="eyebrow">ORGANIZE SEUS PRODUTOS</div><h2>Nova categoria</h2><p>Use categorias para deixar o cardápio fácil de explorar.</p></div><button type="button" className="modal-close" onClick={onClose} aria-label="Fechar"><X size={17} /></button></div>
    <label className="form-label">Nome da categoria<input autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="Ex.: Sobremesas" /></label>
    {error && <div className="form-error">{error}</div>}
    <div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button type="submit" className="primary-button"><Plus size={15} /> Criar categoria</button></div>
  </form></div>
}

function OrdersPage({ orders, filter, setFilter, search, setSearch, onNewOrder, onOpenOrder, onChangeStatus }: {
  orders: Order[]; filter: string; setFilter: (value: string) => void; search: string; setSearch: (value: string) => void; onNewOrder: () => void; onOpenOrder: (order: Order) => void; onChangeStatus: (code: string, status: OrderStatus) => void
}) {
  const options = ['Todos', 'Aguardando', 'Preparando', 'Pronto', 'Saiu para entrega', 'Concluído', 'Cancelado']
  return <>
    <div className="page-title-row"><div><div className="eyebrow">SEU MOVIMENTO EM TEMPO REAL</div><h1>Pedidos <span className="title-icon"><ClipboardList size={23} strokeWidth={1.8} /></span></h1><p className="page-subtitle">Acompanhe tudo que está saindo da cozinha.</p></div><div className="title-actions"><div className="orders-today"><strong>{orders.length}</strong><span>nesta visualização</span></div><button className="primary-button" onClick={onNewOrder}><Plus size={16} /> Registrar pedido</button></div></div>
    <div className="orders-tools"><div className="order-filter-tabs">{options.map((option) => <button key={option} className={filter === option ? 'selected' : ''} onClick={() => setFilter(option)}>{option}</button>)}</div><label className="search-box order-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar por nome ou código..." /></label></div>
    <div className="panel full-panel"><div className="panel-heading"><div><h3>Pedidos recentes</h3><p>Os pedidos mais novos aparecem primeiro. Atualize a etapa conforme avança.</p></div><span className="updated-tag"><CircleDot size={11} /> Demonstração</span></div>
      {orders.length === 0 ? <div className="empty-state compact"><div>🎈</div><h3>Nenhum pedido por aqui</h3><p>Altere os filtros ou registre um pedido para começar.</p><button className="primary-button" onClick={onNewOrder}><Plus size={16} /> Registrar pedido</button></div> : <div className="orders-table">{orders.map((order) => <div className="order-row order-row-rich" key={order.code}><div className="order-bag"><ShoppingBag size={17} strokeWidth={1.8} /></div><div className="order-info"><strong>{order.customer}</strong><span>{order.code} · {order.items} · Hoje, {order.time}</span></div><div className="order-trailing"><strong>{money(order.total)}</strong><Status status={order.status} /></div><label className="status-select-wrap"><span>Etapa</span><select aria-label={`Atualizar status do pedido ${order.code}`} value={order.status} onChange={(event) => onChangeStatus(order.code, event.target.value as OrderStatus)}>{orderStatuses.map((status) => <option key={status}>{status}</option>)}</select></label><button className="order-open-button" onClick={() => onOpenOrder(order)}>Detalhes <ChevronRight size={14} /></button></div>)}</div>}
    </div>
  </>
}

function ManualOrderModal({ products, onClose, onSave }: { products: Product[]; onClose: () => void; onSave: (customer: string, phone: string, product: Product, quantity: number) => void }) {
  const [customer, setCustomer] = useState('')
  const [phone, setPhone] = useState('')
  const [productId, setProductId] = useState(products[0]?.id ?? 0)
  const [quantity, setQuantity] = useState('1')
  const [error, setError] = useState('')
  const selectedProduct = products.find((product) => product.id === productId)
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const parsedQuantity = Number(quantity)
    if (!customer.trim() || !phone.trim() || !selectedProduct || !Number.isInteger(parsedQuantity) || parsedQuantity < 1 || parsedQuantity > 99) { setError('Preencha os dados e escolha uma quantidade válida.'); return }
    onSave(customer.trim(), phone.trim(), selectedProduct, parsedQuantity)
  }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><form className="modal-card" onSubmit={submit}>
    <div className="modal-head"><div><div className="eyebrow">PEDIDO FEITO POR OUTRO CANAL?</div><h2>Registrar pedido</h2><p>Anote aqui um pedido que chegou por telefone, balcão ou WhatsApp.</p></div><button type="button" className="modal-close" onClick={onClose} aria-label="Fechar"><X size={17} /></button></div>
    {products.length === 0 ? <div className="empty-state compact"><div>🍔</div><h3>Adicione um produto primeiro</h3><p>O pedido manual precisa de pelo menos um item disponível no cardápio.</p></div> : <>
      <label className="form-label">Nome do cliente<input autoFocus value={customer} onChange={(event) => setCustomer(event.target.value)} placeholder="Ex.: João Silva" /></label>
      <label className="form-label">Telefone<input value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="(11) 99999-9999" /></label>
      <div className="form-two"><label className="form-label">Produto<select value={productId} onChange={(event) => setProductId(Number(event.target.value))}>{products.map((product) => <option value={product.id} key={product.id}>{product.name} — {money(product.price)}</option>)}</select></label><label className="form-label">Quantidade<input type="number" min="1" max="99" value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label></div>
      {selectedProduct && <div className="manual-order-total"><span>Total do pedido</span><strong>{money(selectedProduct.price * Math.max(1, Number(quantity) || 1))}</strong></div>}
    </>}
    {error && <div className="form-error">{error}</div>}
    <div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button type="submit" className="primary-button" disabled={products.length === 0}><Check size={15} /> Criar pedido</button></div>
  </form></div>
}

function OrderDetailsModal({ order, onClose, onChangeStatus }: { order: Order; onClose: () => void; onChangeStatus: (code: string, status: OrderStatus) => void }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><div className="modal-card detail-modal">
    <div className="modal-head"><div><div className="eyebrow">DETALHES DO PEDIDO</div><h2>{order.code}</h2><p>Recebido hoje às {order.time}</p></div><button className="modal-close" onClick={onClose} aria-label="Fechar"><X size={17} /></button></div>
    <div className="order-detail-block"><span>Cliente</span><strong>{order.customer}</strong><small>{order.phone}</small></div>
    <div className="order-detail-block"><span>Itens pedidos</span><strong>{order.items}</strong></div>
    <div className="order-detail-total"><span>Total</span><strong>{money(order.total)}</strong></div>
    <label className="form-label">Etapa do pedido<select value={order.status} onChange={(event) => onChangeStatus(order.code, event.target.value as OrderStatus)}>{orderStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
    <div className="modal-footer"><button className="secondary-button" onClick={onClose}>Fechar</button></div>
  </div></div>
}

function StorePage({ storeOpen, store, onToggleStore, onEdit, onCopyLink, onPreview }: { storeOpen: boolean; store: StoreSettings; onToggleStore: () => void; onEdit: () => void; onCopyLink: () => void; onPreview: () => void }) {
  return <>
    <div className="page-title-row"><div><div className="eyebrow">A SUA VITRINE NA INTERNET</div><h1>Minha loja <span className="title-icon"><Store size={23} strokeWidth={1.8} /></span></h1><p className="page-subtitle">As informações que seus clientes veem antes de pedir.</p></div><div className="title-actions"><button className="secondary-button" onClick={onPreview}><Eye size={15} /> Ver vitrine</button><button className="primary-button" onClick={onEdit}><Pencil size={15} /> Editar informações</button></div></div>
    <section className={`store-manage-card ${storeOpen ? 'manage-open' : 'manage-closed'}`}><div className="manage-icon">{storeOpen ? <Store size={26} /> : <Moon size={26} />}</div><div className="manage-copy"><span className="eyebrow">STATUS DA LOJA</span><h2>{storeOpen ? 'Sua loja está aberta' : 'Sua loja está fechada'}</h2><p>{storeOpen ? 'Seu cardápio está visível e você pode receber novos pedidos.' : 'O cardápio não aceita novos pedidos até você abrir novamente.'}</p></div><button className="primary-button" onClick={onToggleStore}>{storeOpen ? 'Fechar loja' : 'Abrir loja'} <ArrowRight size={15} /></button></section>
    <div className="settings-grid">
      <div className="panel settings-panel"><div className="settings-icon"><Tag size={17} /></div><h3>Nome do estabelecimento</h3><p>{store.name}</p><span className="settings-hint">Esse nome aparece no seu cardápio público.</span><button className="text-action" onClick={onEdit}>Editar nome <ArrowRight size={12} /></button></div>
      <div className="panel settings-panel"><div className="settings-icon"><MapPin size={17} /></div><h3>Endereço da loja</h3><p>{store.address}</p><span className="settings-hint">Seus clientes podem consultar o endereço.</span><button className="text-action" onClick={onEdit}>Editar endereço <ArrowRight size={12} /></button></div>
      <div className="panel settings-panel"><div className="settings-icon"><Truck size={17} /></div><h3>Entrega e retirada</h3><p>{[store.delivery && 'Entrega', store.pickup && 'Retirada'].filter(Boolean).join(' e ') || 'Modalidades não configuradas'}</p><span className="settings-hint">Taxa de entrega: {store.delivery ? money(Number(store.deliveryFee.replace(',', '.')) || 0) : 'Não se aplica'}</span><button className="text-action" onClick={onEdit}>Configurar opções <ArrowRight size={12} /></button></div>
      <div className="panel settings-panel"><div className="settings-icon"><Link2 size={17} /></div><h3>Link do seu cardápio</h3><p className="store-url">mesa-alta.com/ana-hamburgueria</p><span className="settings-hint">Compartilhe com seus clientes e nas redes sociais.</span><div className="inline-actions"><button className="text-action" onClick={onCopyLink}><Copy size={12} /> Copiar link</button><button className="text-action" onClick={onPreview}>Ver vitrine <ArrowRight size={12} /></button></div></div>
    </div>
  </>
}

function StoreSettingsModal({ store, onClose, onSave }: { store: StoreSettings; onClose: () => void; onSave: (store: StoreSettings) => void }) {
  const [name, setName] = useState(store.name)
  const [address, setAddress] = useState(store.address)
  const [description, setDescription] = useState(store.description)
  const [delivery, setDelivery] = useState(store.delivery)
  const [pickup, setPickup] = useState(store.pickup)
  const [deliveryFee, setDeliveryFee] = useState(store.deliveryFee)
  const [error, setError] = useState('')
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!name.trim() || !address.trim() || (!delivery && !pickup)) { setError('Informe o nome, o endereço e pelo menos uma modalidade de recebimento.'); return }
    const parsedFee = Number(deliveryFee.replace(',', '.'))
    if (delivery && (!Number.isFinite(parsedFee) || parsedFee < 0)) { setError('Confira a taxa de entrega.'); return }
    onSave({ name: name.trim(), address: address.trim(), description: description.trim(), delivery, pickup, deliveryFee })
  }
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><form className="modal-card" onSubmit={submit}>
    <div className="modal-head"><div><div className="eyebrow">DEIXE SUA VITRINE COM A SUA CARA</div><h2>Informações da loja</h2><p>Esses dados ajudam seus clientes a conhecer seu negócio.</p></div><button type="button" className="modal-close" onClick={onClose} aria-label="Fechar"><X size={17} /></button></div>
    <label className="form-label">Nome do estabelecimento<input value={name} onChange={(event) => setName(event.target.value)} /></label>
    <label className="form-label">Endereço<input value={address} onChange={(event) => setAddress(event.target.value)} /></label>
    <label className="form-label">Uma frase sobre sua loja<textarea rows={2} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Conte um pouquinho sobre o seu negócio" /></label>
    <div className="settings-checks"><label><input type="checkbox" checked={delivery} onChange={(event) => setDelivery(event.target.checked)} /> <Truck size={15} /> Fazemos entrega</label><label><input type="checkbox" checked={pickup} onChange={(event) => setPickup(event.target.checked)} /> <ShoppingBag size={15} /> Retirada no local</label></div>
    {delivery && <label className="form-label">Taxa fixa de entrega (R$)<input inputMode="decimal" value={deliveryFee} onChange={(event) => setDeliveryFee(event.target.value)} /></label>}
    {error && <div className="form-error">{error}</div>}
    <div className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancelar</button><button type="submit" className="primary-button"><Check size={15} /> Salvar informações</button></div>
  </form></div>
}

function StorePreviewModal({ store, storeOpen, products, onClose }: { store: StoreSettings; storeOpen: boolean; products: Product[]; onClose: () => void }) {
  const [cart, setCart] = useState<Record<number, number>>({})
  const [feedback, setFeedback] = useState('')
  const available = products.filter((product) => product.available)
  const cartCount = Object.values(cart).reduce((sum, quantity) => sum + quantity, 0)
  const cartTotal = available.reduce((sum, product) => sum + product.price * (cart[product.id] ?? 0), 0)
  const addToCart = (productId: number) => setCart((current) => ({ ...current, [productId]: (current[productId] ?? 0) + 1 }))
  return <div className="modal-backdrop preview-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><div className="preview-modal">
    <div className="preview-modal-head"><div><span className="preview-label">PRÉVIA DO CLIENTE</span><strong>Assim sua loja aparece por aí</strong></div><button className="modal-close" onClick={onClose} aria-label="Fechar"><X size={17} /></button></div>
    <div className="phone-frame"><div className="phone-notch" /><div className="customer-store-cover"><div className="customer-store-emoji">🍔</div><span className={storeOpen ? 'customer-open' : 'customer-closed'}>{storeOpen ? 'Aberta agora' : 'Fechada no momento'}</span><h2>{store.name}</h2><p>{store.description}</p><small><MapPin size={11} /> {store.address}</small><div className="customer-delivery-tags">{store.delivery && <span><Truck size={11} /> Entrega</span>}{store.pickup && <span><ShoppingBag size={11} /> Retirada</span>}</div></div><div className="customer-menu-title"><div><strong>Nosso cardápio</strong><span>Escolha sua próxima delícia</span></div><span className="customer-menu-count">{available.length} itens</span></div><div className="customer-products">{available.length ? available.map((product) => <div className="customer-product" key={product.id}><div className="customer-product-emoji">{product.emoji}</div><div><strong>{product.name}</strong><span>{product.description}</span><b>{money(product.price)}</b></div><button disabled={!storeOpen} onClick={() => addToCart(product.id)} aria-label={`Adicionar ${product.name}`}>{cart[product.id] ? `+${cart[product.id]}` : <Plus size={15} />}</button></div>) : <p className="preview-empty">Seu cardápio está sendo preparado. Volte em breve!</p>}</div><div className="preview-cart-bar"><span><ShoppingBag size={13} /> {cartCount ? `${cartCount} item(ns) · ${money(cartTotal)}` : 'Sua sacolinha está vazia'}</span><button disabled={!storeOpen || cartCount === 0} onClick={() => setFeedback(`Prévia do pedido montada com ${cartCount} item(ns), total de ${money(cartTotal)}. O envio real será conectado ao Backend.`)}>Ver pedido</button></div></div>
    {feedback && <p className="preview-feedback">{feedback}</p>}
    <p className="preview-disclaimer">Esta é uma prévia demonstrativa. O envio real de pedidos será conectado ao Backend.</p>
  </div></div>
}

function HelpModal({ onClose, onNavigate }: { onClose: () => void; onNavigate: (page: Page) => void }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><div className="modal-card help-modal">
    <div className="modal-head"><div><div className="eyebrow">PODE CONTAR COM A GENTE</div><h2>Como podemos ajudar?</h2><p>Atalhos para as tarefas mais comuns.</p></div><button className="modal-close" onClick={onClose} aria-label="Fechar"><X size={17} /></button></div>
    <button className="help-link" onClick={() => onNavigate('pedidos')}><span><ClipboardList size={17} /></span><div><strong>Organizar meus pedidos</strong><small>Ver pedidos e atualizar cada etapa</small></div><ChevronRight size={16} /></button>
    <button className="help-link" onClick={() => onNavigate('cardapio')}><span><UtensilsCrossed size={17} /></span><div><strong>Mexer no cardápio</strong><small>Adicionar, editar ou pausar produtos</small></div><ChevronRight size={16} /></button>
    <button className="help-link" onClick={() => onNavigate('loja')}><span><Store size={17} /></span><div><strong>Configurar minha loja</strong><small>Endereço, entrega e retirada</small></div><ChevronRight size={16} /></button>
    <div className="help-note"><Lightbulb size={15} /> <span>As alterações deste protótipo são locais. Quando o Backend estiver conectado, os dados poderão ser salvos na sua conta.</span></div>
  </div></div>
}

export default App
